package com.macroapp.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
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
import androidx.compose.ui.unit.dp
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
            )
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

        LazyColumn(
            contentPadding = PaddingValues(
                start = 16.dp,
                end = 16.dp,
                top = padding.calculateTopPadding() + 8.dp,
                bottom = padding.calculateBottomPadding() + 24.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(12.dp),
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
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            item {
                SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
                    listOf(PlaybackMode.RANDOM to "Aleatoria", PlaybackMode.SEQUENCE to "Secuencia (grabada)")
                        .forEachIndexed { i, (mode, label) ->
                            SegmentedButton(
                                selected = m.mode == mode,
                                onClick = { edit { it.copy(mode = mode) } },
                                shape = SegmentedButtonDefaults.itemShape(i, 2),
                            ) { Text(label) }
                        }
                }
                Text(
                    if (random) {
                        "En cada intervalo elige al azar una de las acciones según su probabilidad."
                    } else {
                        "Repite los pasos en orden, con los tiempos grabados. Ideal para grabar tus toques."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(top = 4.dp),
                )
            }

            item { TimingSection(m, ::edit) }

            item {
                HorizontalDivider()
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 8.dp)) {
                    Text(
                        if (random) "Acciones ($count)" else "Pasos ($count)",
                        style = MaterialTheme.typography.titleMedium,
                        modifier = Modifier.weight(1f),
                    )
                    if (count > 0) {
                        TextButton(onClick = {
                            edit { if (it.mode == PlaybackMode.RANDOM) it.copy(actions = emptyList()) else it.copy(steps = emptyList()) }
                        }) { Text("Borrar todo") }
                    }
                }
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { onRecord(m) },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                    ) { Text("● Grabar toques") }
                    val (w, h) = screen
                    OutlinedButton(onClick = {
                        dialog = EditorDialog.Add(MacroAction.Tap(Point(w / 2f, h / 2f)))
                    }) { Text("+ Toque") }
                    OutlinedButton(onClick = {
                        dialog = EditorDialog.Add(MacroAction.TapInArea(Area(w * 0.25f, h * 0.35f, w * 0.75f, h * 0.65f)))
                    }) { Text("+ Zona") }
                    OutlinedButton(onClick = { dialog = EditorDialog.SwipePresets }) { Text("+ Deslizar") }
                    OutlinedButton(onClick = {
                        dialog = EditorDialog.Add(MacroAction.Pause(1000, 3000))
                    }) { Text("+ Pausa") }
                }
            }

            if (random) {
                itemsIndexed(m.actions) { i, action ->
                    ActionRow(
                        text = action.describe(),
                        onEdit = { dialog = EditorDialog.Edit(i, action) },
                        onDelete = { edit { it.copy(actions = it.actions.filterIndexed { j, _ -> j != i }) } },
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
                    }
                }
            } else {
                itemsIndexed(m.steps) { i, step ->
                    ActionRow(
                        text = "${i + 1}. ${step.action.describe()}",
                        onEdit = { dialog = EditorDialog.Edit(i, step.action) },
                        onDelete = { edit { it.copy(steps = it.steps.filterIndexed { j, _ -> j != i }) } },
                        onMoveUp = if (i > 0) ({ edit { it.copy(steps = it.steps.swap(i, i - 1)) } }) else null,
                        onMoveDown = if (i < m.steps.lastIndex) ({ edit { it.copy(steps = it.steps.swap(i, i + 1)) } }) else null,
                    ) {
                        NumberField(
                            label = "Espera antes (ms)",
                            value = step.delayMs,
                            range = 0L..IntervalConfig.MAX_DELAY_MS,
                            onValue = { d -> edit { it.copy(steps = it.steps.replaceAt(i) { s -> s.copy(delayMs = d) }) } },
                            modifier = Modifier.width(160.dp),
                        )
                    }
                }
            }

            item {
                m.problems().forEach {
                    Text(it, color = MaterialTheme.colorScheme.error)
                }
                Button(
                    onClick = { onUse(m) },
                    enabled = m.isPlayable,
                    modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                ) { Text("▶ Usar esta macro") }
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
private fun TimingSection(m: MacroConfig, edit: ((MacroConfig) -> MacroConfig) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        if (m.mode == PlaybackMode.RANDOM) {
            NumberField(
                label = "Cada cuánto (ms) — 1000 = 1 segundo",
                value = m.interval.baseMs,
                range = IntervalConfig.MIN_DELAY_MS..IntervalConfig.MAX_DELAY_MS,
                onValue = { v -> edit { it.copy(interval = it.interval.copy(baseMs = v)) } },
                modifier = Modifier.fillMaxWidth(),
            )
        }
        var jitter by remember(m.id, m.interval.jitterPercent) { mutableFloatStateOf(m.interval.jitterPercent.toFloat()) }
        val j = jitter.roundToInt()
        Text(
            if (m.mode == PlaybackMode.RANDOM) {
                val r = IntervalConfig.jitterRange(m.interval.baseMs, j)
                "Variación aleatoria del tiempo: ±$j % (entre ${r.first} y ${r.last} ms)"
            } else {
                "Variación aleatoria de los tiempos grabados: ±$j %"
            },
        )
        Slider(
            value = jitter,
            onValueChange = { jitter = it },
            onValueChangeFinished = { edit { it.copy(interval = it.interval.copy(jitterPercent = j)) } },
            valueRange = 0f..100f,
        )
        NumberField(
            label = if (m.mode == PlaybackMode.RANDOM) "Repeticiones: eventos (0 = sin fin)" else "Repeticiones: vueltas (0 = sin fin)",
            value = m.repeat.toLong(),
            range = 0L..1_000_000L,
            onValue = { v -> edit { it.copy(repeat = v.toInt()) } },
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
private fun ActionRow(
    text: String,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onMoveUp: (() -> Unit)? = null,
    onMoveDown: (() -> Unit)? = null,
    field: @Composable () -> Unit,
) {
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp)) {
            Text(text, style = MaterialTheme.typography.bodyMedium)
            Row(verticalAlignment = Alignment.CenterVertically) {
                field()
                Box(Modifier.weight(1f))
                if (onMoveUp != null || onMoveDown != null) {
                    IconButton(onClick = { onMoveUp?.invoke() }, enabled = onMoveUp != null) {
                        Icon(Icons.Default.KeyboardArrowUp, contentDescription = "Subir")
                    }
                    IconButton(onClick = { onMoveDown?.invoke() }, enabled = onMoveDown != null) {
                        Icon(Icons.Default.KeyboardArrowDown, contentDescription = "Bajar")
                    }
                }
                IconButton(onClick = onEdit) { Icon(Icons.Default.Edit, contentDescription = "Editar") }
                IconButton(onClick = onDelete) { Icon(Icons.Default.Delete, contentDescription = "Eliminar") }
            }
        }
    }
}

private fun <T> List<T>.replaceAt(index: Int, transform: (T) -> T): List<T> =
    mapIndexed { i, item -> if (i == index) transform(item) else item }

private fun <T> List<T>.swap(i: Int, j: Int): List<T> =
    toMutableList().also { val t = it[i]; it[i] = it[j]; it[j] = t }
