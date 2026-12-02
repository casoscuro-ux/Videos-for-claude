package com.macroapp.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.macroapp.R
import com.macroapp.data.MacroRepository
import com.macroapp.engine.Area
import com.macroapp.engine.IntervalConfig
import com.macroapp.engine.MacroAction
import com.macroapp.engine.MacroConfig
import com.macroapp.engine.PlaybackMode
import com.macroapp.engine.Point
import com.macroapp.engine.SequenceStep
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** Diálogo abierto en el editor. */
private sealed interface EditorDialog {
    data class Add(val action: MacroAction) : EditorDialog
    data class Edit(val index: Int, val action: MacroAction, val delayMs: Long?) : EditorDialog
    data object SwipePresets : EditorDialog
    data object MultiPresets : EditorDialog
}

/** Máximo del control de variación de posición (más que esto ya no es "ligero"). */
private const val POSITION_SLIDER_MAX = 50f

/**
 * Editor de una macro. Cada cambio se guarda al instante, así lo grabado desde el panel
 * flotante aparece aquí solo al volver a la app.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MacroEditorScreen(
    macroId: String,
    repo: MacroRepository,
    onBack: () -> Unit,
    onUse: (MacroConfig) -> Unit,
    onRecord: (MacroConfig) -> Unit,
) {
    val stored by remember(macroId) { repo.macro(macroId) }.collectAsStateWithLifecycle(initialValue = null)
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val screen = remember { screenSizePx(context) }
    var dialog by remember { mutableStateOf<EditorDialog?>(null) }

    fun edit(transform: (MacroConfig) -> MacroConfig) {
        scope.launch { repo.update(macroId, transform) }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Editar macro", style = MaterialTheme.typography.titleLarge) },
                navigationIcon = {
                    IconButton(onClick = onBack) { AppIcon(R.drawable.ic_arrow_back, "Volver") }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background),
            )
        },
        bottomBar = { stored?.let { m -> UseBar(m, onUse = { onUse(m) }) } },
    ) { padding ->
        val m = stored
        if (m == null) {
            Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
            return@Scaffold
        }
        val random = m.mode == PlaybackMode.RANDOM
        val count = if (random) m.actions.size else m.steps.size
        val totalWeight = m.actions.sumOf { it.weight }.coerceAtLeast(1)

        LazyColumn(
            contentPadding = PaddingValues(
                start = 12.dp,
                end = 12.dp,
                top = padding.calculateTopPadding(),
                bottom = padding.calculateBottomPadding() + 12.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            item {
                var name by remember(m.id) { mutableStateOf(m.name) }
                OutlinedTextField(
                    value = name,
                    onValueChange = { v ->
                        name = v
                        if (v.isNotBlank()) edit { it.copy(name = v.trim()) }
                    },
                    label = { Text("Nombre") },
                    singleLine = true,
                    shape = MaterialTheme.shapes.small,
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            item {
                SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
                    listOf(
                        Triple(PlaybackMode.RANDOM, "Aleatoria", R.drawable.ic_shuffle),
                        Triple(PlaybackMode.SEQUENCE, "Grabada (en orden)", R.drawable.ic_list),
                    ).forEachIndexed { i, (mode, label, icon) ->
                        SegmentedButton(
                            selected = m.mode == mode,
                            onClick = { edit { it.copy(mode = mode) } },
                            shape = SegmentedButtonDefaults.itemShape(i, 2),
                            icon = { AppIcon(icon, null, size = 18.dp) },
                        ) { Text(label, maxLines = 1) }
                    }
                }
            }

            item { SettingsCard(m, ::edit) }

            item {
                ActionsHeader(
                    title = if (random) "Acciones ($count)" else "Pasos ($count)",
                    canClear = count > 0,
                    onClear = { edit { if (it.mode == PlaybackMode.RANDOM) it.copy(actions = emptyList()) else it.copy(steps = emptyList()) } },
                    onRecord = { onRecord(m) },
                    onAdd = { kind ->
                        val (w, h) = screen
                        dialog = when (kind) {
                            AddKind.TAP -> EditorDialog.Add(MacroAction.Tap(Point(w / 2f, h / 2f)))
                            AddKind.ZONE -> EditorDialog.Add(MacroAction.TapInArea(Area(w * 0.25f, h * 0.35f, w * 0.75f, h * 0.65f)))
                            AddKind.SWIPE -> EditorDialog.SwipePresets
                            AddKind.MULTI -> EditorDialog.MultiPresets
                            AddKind.PAUSE -> EditorDialog.Add(MacroAction.Pause(1000, 3000))
                        }
                    },
                )
            }

            if (count == 0) {
                item {
                    Text(
                        if (random) {
                            "Graba gestos o agrégalos a mano. En cada ciclo sale uno al azar según su probabilidad."
                        } else {
                            "Pulsa Grabar, ve a la app y haz tus toques: se repetirán en orden con sus tiempos."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(horizontal = 4.dp, vertical = 8.dp),
                    )
                }
            }

            if (random) {
                itemsIndexed(m.actions) { i, action ->
                    ActionRow(
                        action = action,
                        detail = (if (action.weight == 0) "Desactivada" else "${action.weight * 100 / totalWeight} %") +
                            " · " + action.describe(),
                        dimmed = action.weight == 0,
                        onClick = { dialog = EditorDialog.Edit(i, action, null) },
                    ) {
                        Stepper(
                            value = action.weight,
                            onChange = { w -> edit { it.copy(actions = it.actions.replaceAt(i) { a -> a.withWeight(w) }) } },
                        )
                    }
                }
            } else {
                itemsIndexed(m.steps) { i, step ->
                    ActionRow(
                        action = step.action,
                        index = i + 1,
                        detail = "Espera ${formatMs(step.delayMs)} · " + step.action.describe(),
                        onClick = { dialog = EditorDialog.Edit(i, step.action, step.delayMs) },
                    ) {
                        IconButton(
                            onClick = { edit { it.copy(steps = it.steps.swap(i, i - 1)) } },
                            enabled = i > 0,
                            modifier = Modifier.size(36.dp),
                        ) { AppIcon(R.drawable.ic_chevron_up, "Subir") }
                        IconButton(
                            onClick = { edit { it.copy(steps = it.steps.swap(i, i + 1)) } },
                            enabled = i < m.steps.lastIndex,
                            modifier = Modifier.size(36.dp),
                        ) { AppIcon(R.drawable.ic_chevron_down, "Bajar") }
                    }
                }
            }
        }
    }

    when (val d = dialog) {
        null -> Unit
        EditorDialog.SwipePresets -> SwipePresetDialog(screen, onDismiss = { dialog = null }) { dialog = EditorDialog.Add(it) }
        EditorDialog.MultiPresets -> MultiPresetDialog(screen, onDismiss = { dialog = null }) { dialog = EditorDialog.Add(it) }
        is EditorDialog.Add -> {
            val sequence = stored?.mode == PlaybackMode.SEQUENCE
            ActionDialog(
                initial = d.action,
                screen = screen,
                delayMs = if (sequence) 500L else null,
                onDismiss = { dialog = null },
            ) { action, delay ->
                edit {
                    if (it.mode == PlaybackMode.RANDOM) {
                        it.copy(actions = it.actions + action)
                    } else {
                        it.copy(steps = it.steps + SequenceStep(delayMs = delay ?: 500, action = action))
                    }
                }
                dialog = null
            }
        }
        is EditorDialog.Edit -> ActionDialog(
            initial = d.action,
            screen = screen,
            delayMs = d.delayMs,
            onDelete = {
                edit {
                    if (it.mode == PlaybackMode.RANDOM) {
                        it.copy(actions = it.actions.filterIndexed { j, _ -> j != d.index })
                    } else {
                        it.copy(steps = it.steps.filterIndexed { j, _ -> j != d.index })
                    }
                }
                dialog = null
            },
            onDismiss = { dialog = null },
        ) { action, delay ->
            edit {
                if (it.mode == PlaybackMode.RANDOM) {
                    it.copy(actions = it.actions.replaceAt(d.index) { action })
                } else {
                    it.copy(steps = it.steps.replaceAt(d.index) { s -> SequenceStep(delay ?: s.delayMs, action) })
                }
            }
            dialog = null
        }
    }
}

private enum class AddKind { TAP, ZONE, SWIPE, MULTI, PAUSE }

@Composable
private fun ActionsHeader(
    title: String,
    canClear: Boolean,
    onClear: () -> Unit,
    onRecord: () -> Unit,
    onAdd: (AddKind) -> Unit,
) {
    var menu by remember { mutableStateOf(false) }
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 4.dp)) {
        Text(title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
        if (canClear) {
            TextButton(onClick = onClear, contentPadding = PaddingValues(horizontal = 8.dp)) { Text("Borrar todo") }
        }
        Button(
            onClick = onRecord,
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.error,
                contentColor = MaterialTheme.colorScheme.onError,
            ),
            contentPadding = PaddingValues(horizontal = 12.dp),
            modifier = Modifier.height(36.dp),
        ) {
            AppIcon(R.drawable.ic_record, null, size = 14.dp)
            Spacer(Modifier.width(6.dp))
            Text("Grabar")
        }
        Spacer(Modifier.width(6.dp))
        Box {
            FilledTonalButton(
                onClick = { menu = true },
                contentPadding = PaddingValues(horizontal = 12.dp),
                modifier = Modifier.height(36.dp),
            ) {
                AppIcon(R.drawable.ic_add, null, size = 18.dp)
                Spacer(Modifier.width(4.dp))
                Text("Agregar")
            }
            DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                listOf(
                    Triple(AddKind.TAP, "Toque", R.drawable.ic_tap),
                    Triple(AddKind.ZONE, "Toque en zona", R.drawable.ic_zone),
                    Triple(AddKind.SWIPE, "Deslizar", R.drawable.ic_swipe),
                    Triple(AddKind.MULTI, "Varios dedos", R.drawable.ic_multi),
                    Triple(AddKind.PAUSE, "Pausa", R.drawable.ic_hourglass),
                ).forEach { (kind, label, icon) ->
                    DropdownMenuItem(
                        text = { Text(label) },
                        leadingIcon = { AppIcon(icon, null, size = 20.dp) },
                        onClick = {
                            menu = false
                            onAdd(kind)
                        },
                    )
                }
            }
        }
    }
}

/** Tiempo, posición y repeticiones en una sola tarjeta compacta. */
@Composable
private fun SettingsCard(m: MacroConfig, edit: ((MacroConfig) -> MacroConfig) -> Unit) {
    val random = m.mode == PlaybackMode.RANDOM
    Card(
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
    ) {
        Column(Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (random) {
                    NumberField(
                        label = "Cada",
                        value = m.interval.baseMs,
                        range = IntervalConfig.MIN_DELAY_MS..IntervalConfig.MAX_DELAY_MS,
                        onValue = { v -> edit { it.copy(interval = it.interval.copy(baseMs = v)) } },
                        suffix = "ms",
                        modifier = Modifier.weight(1f),
                    )
                }
                NumberField(
                    label = if (random) "Repetir (0 = sin fin)" else "Vueltas (0 = sin fin)",
                    value = m.repeat.toLong(),
                    range = 0L..1_000_000L,
                    onValue = { v -> edit { it.copy(repeat = v.toInt()) } },
                    modifier = Modifier.weight(1f),
                )
            }

            var jitter by remember(m.id, m.interval.jitterPercent) { mutableFloatStateOf(m.interval.jitterPercent.toFloat()) }
            val j = jitter.roundToInt()
            SliderRow(
                icon = R.drawable.ic_schedule,
                label = if (random) {
                    val r = IntervalConfig.jitterRange(m.interval.baseMs, j)
                    "Tiempo ±$j %  (${formatMs(r.first)} a ${formatMs(r.last)})"
                } else {
                    "Tiempo ±$j %"
                },
                value = jitter,
                range = 0f..100f,
                onChange = { jitter = it },
                onDone = { edit { it.copy(interval = it.interval.copy(jitterPercent = j)) } },
            )

            var px by remember(m.id, m.positionJitterPx) { mutableFloatStateOf(m.positionJitterPx.coerceAtMost(POSITION_SLIDER_MAX)) }
            SliderRow(
                icon = R.drawable.ic_place,
                label = if (px.roundToInt() == 0) "Posición exacta" else "Posición ±${px.roundToInt()} px  (toques y deslizamientos)",
                value = px,
                range = 0f..POSITION_SLIDER_MAX,
                onChange = { px = it },
                onDone = { edit { it.copy(positionJitterPx = px.roundToInt().toFloat()) } },
            )
        }
    }
}

@Composable
private fun SliderRow(
    icon: Int,
    label: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    onChange: (Float) -> Unit,
    onDone: () -> Unit,
) {
    Column(Modifier.padding(top = 6.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            AppIcon(icon, null, tint = MaterialTheme.colorScheme.secondary, size = 18.dp)
            Spacer(Modifier.width(8.dp))
            Text(label, style = MaterialTheme.typography.bodySmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        Slider(
            value = value,
            onValueChange = onChange,
            onValueChangeFinished = onDone,
            valueRange = range,
            colors = SliderDefaults.colors(
                thumbColor = MaterialTheme.colorScheme.primary,
                activeTrackColor = MaterialTheme.colorScheme.secondary,
                inactiveTrackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
            ),
            modifier = Modifier.height(32.dp),
        )
    }
}

@Composable
private fun UseBar(m: MacroConfig, onUse: () -> Unit) {
    Surface(color = MaterialTheme.colorScheme.background) {
        Column(Modifier.navigationBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp)) {
            m.problems().firstOrNull()?.let {
                Text(
                    it,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(bottom = 6.dp),
                )
            }
            Button(
                onClick = onUse,
                enabled = m.isPlayable,
                modifier = Modifier.fillMaxWidth().height(48.dp),
            ) {
                AppIcon(R.drawable.ic_play, null, size = 20.dp)
                Spacer(Modifier.width(8.dp))
                Text("Usar esta macro")
            }
        }
    }
}

/** Contador compacto − n + para la probabilidad (0 a 100). */
@Composable
private fun Stepper(value: Int, onChange: (Int) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = { onChange((value - 1).coerceAtLeast(0)) }, enabled = value > 0, modifier = Modifier.size(32.dp)) {
            AppIcon(R.drawable.ic_remove, "Menos probable", size = 18.dp)
        }
        Text(
            value.toString(),
            style = MaterialTheme.typography.titleSmall,
            modifier = Modifier.width(24.dp),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
        )
        IconButton(onClick = { onChange((value + 1).coerceAtMost(100)) }, enabled = value < 100, modifier = Modifier.size(32.dp)) {
            AppIcon(R.drawable.ic_add, "Más probable", size = 18.dp)
        }
    }
}

@Composable
private fun ActionRow(
    action: MacroAction,
    detail: String,
    onClick: () -> Unit,
    index: Int? = null,
    dimmed: Boolean = false,
    trailing: @Composable () -> Unit,
) {
    val visual = actionVisual(action)
    Card(
        onClick = onClick,
        shape = MaterialTheme.shapes.small,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(start = 10.dp, top = 8.dp, bottom = 8.dp, end = 4.dp),
        ) {
            IconBadge(
                visual.icon,
                background = if (dimmed) MaterialTheme.colorScheme.surfaceContainerHigh else MaterialTheme.colorScheme.primaryContainer,
                tint = if (dimmed) MaterialTheme.colorScheme.outline else MaterialTheme.colorScheme.onPrimaryContainer,
                size = 32.dp,
                rotation = visual.rotation,
            )
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    (index?.let { "$it. " } ?: "") + action.label(),
                    style = MaterialTheme.typography.titleSmall,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    detail,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            trailing()
        }
    }
}

private fun <T> List<T>.replaceAt(index: Int, transform: (T) -> T): List<T> =
    mapIndexed { i, item -> if (i == index) transform(item) else item }

private fun <T> List<T>.swap(i: Int, j: Int): List<T> =
    toMutableList().also { val t = it[i]; it[i] = it[j]; it[j] = t }
