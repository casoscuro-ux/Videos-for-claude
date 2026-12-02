package com.macroapp.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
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
    data class Edit(val index: Int, val action: MacroAction) : EditorDialog
    data object SwipePresets : EditorDialog
}

/** Máximo del control de variación de posición (el motor admite más, pero más de esto ya no es "ligero"). */
private const val POSITION_SLIDER_MAX = 50f

/**
 * Editor de una macro. Cada cambio se guarda al instante, así lo grabado desde el panel
 * flotante aparece aquí solo al volver a la app.
 */
@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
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
                title = { Text("Editar macro") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Volver")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background),
            )
        },
        bottomBar = {
            stored?.let { m -> UseBar(m, onUse = { onUse(m) }) }
        },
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
        val itemMod = Modifier.padding(horizontal = 16.dp)

        LazyColumn(
            contentPadding = PaddingValues(
                top = padding.calculateTopPadding() + 4.dp,
                bottom = padding.calculateBottomPadding() + 24.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item {
                var name by remember(m.id) { mutableStateOf(m.name) }
                OutlinedTextField(
                    value = name,
                    onValueChange = { v ->
                        name = v
                        if (v.isNotBlank()) edit { it.copy(name = v.trim()) }
                    },
                    label = { Text("Nombre de la macro") },
                    singleLine = true,
                    shape = MaterialTheme.shapes.medium,
                    textStyle = MaterialTheme.typography.titleMedium,
                    modifier = itemMod.fillMaxWidth(),
                )
            }

            item {
                Row(itemMod.height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    ModeCard(
                        symbol = "🎲",
                        title = "Aleatoria",
                        text = "Elige una acción al azar cada cierto tiempo",
                        selected = random,
                        onClick = { edit { it.copy(mode = PlaybackMode.RANDOM) } },
                        modifier = Modifier.weight(1f).fillMaxHeight(),
                    )
                    ModeCard(
                        symbol = "🔴",
                        title = "Grabada",
                        text = "Repite tus toques en orden, con sus tiempos",
                        selected = !random,
                        onClick = { edit { it.copy(mode = PlaybackMode.SEQUENCE) } },
                        modifier = Modifier.weight(1f).fillMaxHeight(),
                    )
                }
            }

            item { TimingSection(m, ::edit, itemMod) }
            item { PositionSection(m, ::edit, itemMod) }

            item {
                SectionCard(
                    symbol = if (random) "🧩" else "📜",
                    title = if (random) "Acciones ($count)" else "Pasos ($count)",
                    subtitle = if (random) {
                        "Graba gestos o agrégalos a mano. La probabilidad decide cuál sale."
                    } else {
                        "Se ejecutan de arriba abajo y vuelve a empezar."
                    },
                    color = MaterialTheme.colorScheme.tertiary,
                    modifier = itemMod,
                    trailing = if (count > 0) {
                        {
                            TextButton(onClick = {
                                edit { if (it.mode == PlaybackMode.RANDOM) it.copy(actions = emptyList()) else it.copy(steps = emptyList()) }
                            }) { Text("Borrar todo") }
                        }
                    } else {
                        null
                    },
                ) {
                    Button(
                        onClick = { onRecord(m) },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.tertiary),
                        modifier = Modifier.fillMaxWidth().height(52.dp),
                    ) { Text("●  Grabar toques en pantalla") }
                    val (w, h) = screen
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        AddChip("👆", "Toque") { dialog = EditorDialog.Add(MacroAction.Tap(Point(w / 2f, h / 2f))) }
                        AddChip("🎯", "Zona") {
                            dialog = EditorDialog.Add(MacroAction.TapInArea(Area(w * 0.25f, h * 0.35f, w * 0.75f, h * 0.65f)))
                        }
                        AddChip("↕", "Deslizar") { dialog = EditorDialog.SwipePresets }
                        AddChip("⏸", "Pausa") { dialog = EditorDialog.Add(MacroAction.Pause(1000, 3000)) }
                    }
                }
            }

            if (random) {
                itemsIndexed(m.actions) { i, action ->
                    ActionRow(
                        action = action,
                        index = null,
                        onEdit = { dialog = EditorDialog.Edit(i, action) },
                        onDelete = { edit { it.copy(actions = it.actions.filterIndexed { j, _ -> j != i }) } },
                        modifier = itemMod,
                    ) {
                        NumberField(
                            label = "Probabilidad",
                            value = action.weight.toLong(),
                            range = 0L..100L,
                            onValue = { w ->
                                edit { it.copy(actions = it.actions.replaceAt(i) { a -> a.withWeight(w.toInt()) }) }
                            },
                            modifier = Modifier.width(130.dp),
                        )
                        Spacer(Modifier.width(12.dp))
                        Text(
                            if (action.weight == 0) "Desactivada" else "≈ ${action.weight * 100 / totalWeight} % de las veces",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            } else {
                itemsIndexed(m.steps) { i, step ->
                    ActionRow(
                        action = step.action,
                        index = i + 1,
                        onEdit = { dialog = EditorDialog.Edit(i, step.action) },
                        onDelete = { edit { it.copy(steps = it.steps.filterIndexed { j, _ -> j != i }) } },
                        modifier = itemMod,
                    ) {
                        NumberField(
                            label = "Espera antes",
                            value = step.delayMs,
                            range = 0L..IntervalConfig.MAX_DELAY_MS,
                            onValue = { d -> edit { it.copy(steps = it.steps.replaceAt(i) { s -> s.copy(delayMs = d) }) } },
                            suffix = "ms",
                            modifier = Modifier.width(150.dp),
                        )
                        Spacer(Modifier.weight(1f))
                        IconButton(onClick = { edit { it.copy(steps = it.steps.swap(i, i - 1)) } }, enabled = i > 0) {
                            Icon(Icons.Default.KeyboardArrowUp, contentDescription = "Subir")
                        }
                        IconButton(
                            onClick = { edit { it.copy(steps = it.steps.swap(i, i + 1)) } },
                            enabled = i < m.steps.lastIndex,
                        ) {
                            Icon(Icons.Default.KeyboardArrowDown, contentDescription = "Bajar")
                        }
                    }
                }
            }
        }
    }

    when (val d = dialog) {
        null -> Unit
        EditorDialog.SwipePresets -> SwipePresetDialog(
            screen = screen,
            onDismiss = { dialog = null },
            onPick = { dialog = EditorDialog.Add(it) },
        )
        is EditorDialog.Add -> ActionDialog(d.action, screen, onDismiss = { dialog = null }) { action ->
            edit {
                if (it.mode == PlaybackMode.RANDOM) {
                    it.copy(actions = it.actions + action)
                } else {
                    it.copy(steps = it.steps + SequenceStep(delayMs = 500, action = action))
                }
            }
            dialog = null
        }
        is EditorDialog.Edit -> ActionDialog(d.action, screen, onDismiss = { dialog = null }) { action ->
            edit {
                if (it.mode == PlaybackMode.RANDOM) {
                    it.copy(actions = it.actions.replaceAt(d.index) { action })
                } else {
                    it.copy(steps = it.steps.replaceAt(d.index) { s -> s.copy(action = action) })
                }
            }
            dialog = null
        }
    }
}

@Composable
private fun UseBar(m: MacroConfig, onUse: () -> Unit) {
    Surface(color = MaterialTheme.colorScheme.surfaceContainerLowest, shadowElevation = 8.dp) {
        Column(Modifier.navigationBarsPadding().padding(horizontal = 16.dp, vertical = 12.dp)) {
            m.problems().firstOrNull()?.let {
                Text(
                    "⚠ $it",
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(bottom = 8.dp),
                )
            }
            Button(
                onClick = onUse,
                enabled = m.isPlayable,
                colors = ButtonDefaults.buttonColors(containerColor = Mint, contentColor = Color.White),
                modifier = Modifier.fillMaxWidth().height(54.dp),
            ) { Text("▶  Usar esta macro", style = MaterialTheme.typography.titleMedium) }
        }
    }
}

@Composable
private fun ModeCard(
    symbol: String,
    title: String,
    text: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val color = MaterialTheme.colorScheme.primary
    Card(
        onClick = onClick,
        modifier = modifier,
        shape = MaterialTheme.shapes.medium,
        border = if (selected) BorderStroke(2.dp, color) else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        colors = CardDefaults.cardColors(
            containerColor = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceContainerLowest,
        ),
    ) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(symbol, fontSize = 26.sp)
            Text(title, style = MaterialTheme.typography.titleMedium)
            Text(text, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun TimingSection(m: MacroConfig, edit: ((MacroConfig) -> MacroConfig) -> Unit, modifier: Modifier) {
    val random = m.mode == PlaybackMode.RANDOM
    SectionCard(
        symbol = "⏱",
        title = "Tiempo",
        subtitle = if (random) "Cada cuánto actúa y cuánto varía" else "Variación de los tiempos grabados",
        color = MaterialTheme.colorScheme.primary,
        modifier = modifier,
    ) {
        if (random) {
            NumberField(
                label = "Cada cuánto",
                value = m.interval.baseMs,
                range = IntervalConfig.MIN_DELAY_MS..IntervalConfig.MAX_DELAY_MS,
                onValue = { v -> edit { it.copy(interval = it.interval.copy(baseMs = v)) } },
                suffix = "ms",
                modifier = Modifier.fillMaxWidth(),
            )
        }
        var jitter by remember(m.id, m.interval.jitterPercent) { mutableFloatStateOf(m.interval.jitterPercent.toFloat()) }
        val j = jitter.roundToInt()
        SliderHeader(
            label = "Variación aleatoria",
            value = "±$j %",
            detail = if (random) {
                val r = IntervalConfig.jitterRange(m.interval.baseMs, j)
                "Entre ${formatMs(r.first)} y ${formatMs(r.last)}"
            } else {
                null
            },
        )
        Slider(
            value = jitter,
            onValueChange = { jitter = it },
            onValueChangeFinished = { edit { it.copy(interval = it.interval.copy(jitterPercent = j)) } },
            valueRange = 0f..100f,
        )
        NumberField(
            label = if (random) "Repeticiones (eventos)" else "Repeticiones (vueltas)",
            value = m.repeat.toLong(),
            range = 0L..1_000_000L,
            onValue = { v -> edit { it.copy(repeat = v.toInt()) } },
            suffix = if (m.repeat == 0) "sin fin" else "veces",
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
private fun PositionSection(m: MacroConfig, edit: ((MacroConfig) -> MacroConfig) -> Unit, modifier: Modifier) {
    SectionCard(
        symbol = "📍",
        title = "Posición",
        subtitle = "Cada toque y deslizamiento cae ligeramente en otro lugar, como un dedo real.",
        color = MaterialTheme.colorScheme.secondary,
        modifier = modifier,
    ) {
        var px by remember(m.id, m.positionJitterPx) {
            mutableFloatStateOf(m.positionJitterPx.coerceAtMost(POSITION_SLIDER_MAX))
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                SliderHeader(
                    label = "Variación de posición",
                    value = if (px.roundToInt() == 0) "Exacta" else "±${px.roundToInt()} px",
                    detail = "Se aplica a toques y deslizamientos (inicio y final).",
                )
                Slider(
                    value = px,
                    onValueChange = { px = it },
                    onValueChangeFinished = {
                        edit { it.copy(positionJitterPx = px.roundToInt().toFloat()) }
                    },
                    valueRange = 0f..POSITION_SLIDER_MAX,
                )
            }
            Spacer(Modifier.width(12.dp))
            SpreadPreview(px)
        }
    }
}

/** Dibujo pequeño: el punto objetivo y el área donde puede caer el toque. */
@Composable
private fun SpreadPreview(px: Float) {
    val color = MaterialTheme.colorScheme.secondary
    Canvas(Modifier.size(64.dp)) {
        val c = Offset(size.width / 2, size.height / 2)
        val maxR = size.minDimension / 2 - 2f
        val r = 4.dp.toPx() + (maxR - 4.dp.toPx()) * (px / POSITION_SLIDER_MAX)
        drawCircle(color.copy(alpha = 0.15f), radius = r, center = c)
        drawCircle(color.copy(alpha = 0.6f), radius = r, center = c, style = Stroke(width = 1.5.dp.toPx()))
        drawCircle(color, radius = 3.dp.toPx(), center = c)
    }
}

@Composable
private fun SliderHeader(label: String, value: String, detail: String?) {
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(label, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
            Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.primaryContainer) {
                Text(
                    value,
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.onPrimaryContainer,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                )
            }
        }
        detail?.let {
            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun AddChip(symbol: String, label: String, onClick: () -> Unit) {
    AssistChip(
        onClick = onClick,
        label = { Text("+ $label") },
        leadingIcon = { Text(symbol, fontSize = 16.sp) },
        shape = MaterialTheme.shapes.small,
    )
}

@Composable
private fun ActionRow(
    action: MacroAction,
    index: Int?,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier,
    controls: @Composable RowScope.() -> Unit,
) {
    val (symbol, color) = actionVisual(action)
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(start = 14.dp, end = 4.dp, top = 12.dp, bottom = 8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                EmojiBadge(symbol, color)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        (index?.let { "$it. " } ?: "") + action.label(),
                        style = MaterialTheme.typography.titleSmall,
                    )
                    Text(
                        action.describe(),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                IconButton(onClick = onEdit) { Icon(Icons.Default.Edit, contentDescription = "Editar") }
                IconButton(onClick = onDelete) {
                    Icon(Icons.Default.Delete, contentDescription = "Eliminar", tint = MaterialTheme.colorScheme.error)
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 4.dp)) {
                controls()
            }
        }
    }
}

private fun <T> List<T>.replaceAt(index: Int, transform: (T) -> T): List<T> =
    mapIndexed { i, item -> if (i == index) transform(item) else item }

private fun <T> List<T>.swap(i: Int, j: Int): List<T> =
    toMutableList().also { val t = it[i]; it[i] = it[j]; it[j] = t }
