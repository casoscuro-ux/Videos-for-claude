package com.macroapp.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.macroapp.engine.Area
import com.macroapp.engine.MacroAction
import com.macroapp.engine.Point
import kotlin.math.roundToInt

private const val X = "X"
private const val Y = "Y"
private const val DURATION = "Duración (ms)"
private const val JITTER = "Variación extra (px)"
private const val LEFT = "Izquierda"
private const val TOP = "Arriba"
private const val RIGHT = "Derecha"
private const val BOTTOM = "Abajo"
private const val FROM_X = "X inicio"
private const val FROM_Y = "Y inicio"
private const val TO_X = "X final"
private const val TO_Y = "Y final"
private const val MIN = "Mínimo (ms)"
private const val MAX = "Máximo (ms)"

private fun Float.s() = roundToInt().toString()

private fun fieldsOf(a: MacroAction): Map<String, String> = when (a) {
    is MacroAction.Tap -> linkedMapOf(
        X to a.point.x.s(), Y to a.point.y.s(), DURATION to a.durationMs.toString(), JITTER to a.jitterPx.s(),
    )
    is MacroAction.TapInArea -> linkedMapOf(
        LEFT to a.area.left.s(), TOP to a.area.top.s(), RIGHT to a.area.right.s(), BOTTOM to a.area.bottom.s(),
        DURATION to a.durationMs.toString(),
    )
    is MacroAction.Swipe -> linkedMapOf(
        FROM_X to a.from.x.s(), FROM_Y to a.from.y.s(), TO_X to a.to.x.s(), TO_Y to a.to.y.s(),
        DURATION to a.durationMs.toString(), JITTER to a.jitterPx.s(),
    )
    is MacroAction.Pause -> linkedMapOf(MIN to a.minMs.toString(), MAX to a.maxMs.toString())
}

/** Construye la acción con los valores del formulario; falla con un mensaje si algo no es válido. */
private fun build(initial: MacroAction, f: Map<String, String>): MacroAction {
    fun num(k: String): Long = f[k]?.toLongOrNull() ?: throw IllegalArgumentException("Falta \"$k\"")
    fun fl(k: String) = num(k).toFloat()
    return when (initial) {
        is MacroAction.Tap -> initial.copy(
            point = Point(fl(X), fl(Y)), durationMs = num(DURATION), jitterPx = fl(JITTER),
        )
        is MacroAction.TapInArea -> initial.copy(
            area = Area(fl(LEFT), fl(TOP), fl(RIGHT), fl(BOTTOM)), durationMs = num(DURATION),
        )
        is MacroAction.Swipe -> initial.copy(
            from = Point(fl(FROM_X), fl(FROM_Y)), to = Point(fl(TO_X), fl(TO_Y)),
            durationMs = num(DURATION), jitterPx = fl(JITTER),
        )
        is MacroAction.Pause -> initial.copy(minMs = num(MIN), maxMs = num(MAX))
    }
}

private fun title(a: MacroAction) = when (a) {
    is MacroAction.Tap -> "👆  Toque"
    is MacroAction.TapInArea -> "🎯  Toque al azar en zona"
    is MacroAction.Swipe -> "↕  Deslizamiento"
    is MacroAction.Pause -> "⏸  Pausa aleatoria"
}

private fun hint(a: MacroAction, screen: Pair<Int, Int>) = when (a) {
    is MacroAction.Tap -> "Para una pulsación larga usa 500 ms o más. La variación extra se suma a la de la macro."
    is MacroAction.TapInArea -> "Cada vez toca un punto distinto dentro del rectángulo."
    is MacroAction.Swipe -> "Más duración = deslizamiento más lento. La variación extra se suma a la de la macro."
    is MacroAction.Pause -> "Espera un tiempo al azar entre el mínimo y el máximo."
} + "\nTu pantalla: ${screen.first} × ${screen.second} px."

/** Formulario para crear o editar una acción. */
@Composable
fun ActionDialog(
    initial: MacroAction,
    screen: Pair<Int, Int>,
    onDismiss: () -> Unit,
    onSave: (MacroAction) -> Unit,
) {
    var fields by remember(initial) { mutableStateOf(fieldsOf(initial)) }
    var error by remember(initial) { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title(initial)) },
        text = {
            Column(
                Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(hint(initial, screen), style = MaterialTheme.typography.bodySmall)
                fields.keys.chunked(2).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { key ->
                            OutlinedTextField(
                                value = fields.getValue(key),
                                onValueChange = { v -> fields = fields + (key to v.filter(Char::isDigit).take(7)) },
                                label = { Text(key) },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                modifier = Modifier.weight(1f),
                            )
                        }
                    }
                }
                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            }
        },
        confirmButton = {
            TextButton(onClick = {
                runCatching { build(initial, fields) }
                    .onSuccess(onSave)
                    .onFailure { error = it.message ?: "Valores inválidos" }
            }) { Text("Guardar") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancelar") } },
    )
}

/** Atajos para deslizar la pantalla en una dirección sin escribir coordenadas. */
@Composable
fun SwipePresetDialog(
    screen: Pair<Int, Int>,
    onDismiss: () -> Unit,
    onPick: (MacroAction.Swipe) -> Unit,
) {
    val (w, h) = screen.first.toFloat() to screen.second.toFloat()
    val cx = w / 2
    val cy = h / 2
    val presets = listOf(
        "↑ Hacia arriba (avanzar en listas y videos)" to MacroAction.Swipe(Point(cx, h * 0.75f), Point(cx, h * 0.25f), 300, jitterPx = 20f),
        "↓ Hacia abajo (volver / recargar)" to MacroAction.Swipe(Point(cx, h * 0.25f), Point(cx, h * 0.75f), 300, jitterPx = 20f),
        "← Hacia la izquierda (página siguiente)" to MacroAction.Swipe(Point(w * 0.85f, cy), Point(w * 0.15f, cy), 250, jitterPx = 20f),
        "→ Hacia la derecha (página anterior)" to MacroAction.Swipe(Point(w * 0.15f, cy), Point(w * 0.85f, cy), 250, jitterPx = 20f),
        "Personalizado (escribir coordenadas)" to MacroAction.Swipe(Point(cx, h * 0.7f), Point(cx, h * 0.3f), 300),
    )
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Deslizar la pantalla") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                presets.forEach { (label, swipe) ->
                    OutlinedButton(onClick = { onPick(swipe) }, modifier = Modifier.fillMaxWidth()) { Text(label) }
                }
            }
        },
        confirmButton = {},
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancelar") } },
    )
}
