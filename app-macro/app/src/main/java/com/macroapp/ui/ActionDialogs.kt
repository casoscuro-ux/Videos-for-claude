package com.macroapp.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.macroapp.R
import com.macroapp.engine.Area
import com.macroapp.engine.MacroAction
import com.macroapp.engine.Point
import com.macroapp.engine.Stroke
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.roundToLong
import kotlin.math.sin

private const val X = "X"
private const val Y = "Y"
private const val DURATION = "Duración (ms)"
private const val TOTAL = "Duración total (ms)"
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
private const val DELAY = "Espera antes (ms)"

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
    is MacroAction.MultiTouch -> linkedMapOf(TOTAL to a.totalDurationMs.toString(), JITTER to a.jitterPx.s())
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
        is MacroAction.Swipe -> {
            val from = Point(fl(FROM_X), fl(FROM_Y))
            val to = Point(fl(TO_X), fl(TO_Y))
            // Si cambian los extremos de un deslizamiento curvo grabado, el recorrido deja de tener sentido.
            val keepPath = from.roundEq(initial.from) && to.roundEq(initial.to)
            initial.copy(
                from = from, to = to, durationMs = num(DURATION), jitterPx = fl(JITTER),
                path = if (keepPath) initial.path else emptyList(),
            )
        }
        is MacroAction.MultiTouch -> {
            val total = num(TOTAL)
            require(total in 1..MacroAction.MAX_GESTURE_MS) { "La duración total debe estar entre 1 y ${MacroAction.MAX_GESTURE_MS} ms" }
            val k = total.toDouble() / initial.totalDurationMs
            initial.copy(
                strokes = initial.strokes.map { s ->
                    s.copy(
                        startMs = (s.startMs * k).roundToLong(),
                        durationMs = (s.durationMs * k).roundToLong().coerceAtLeast(1),
                    )
                },
                jitterPx = fl(JITTER),
            )
        }
        is MacroAction.Pause -> initial.copy(minMs = num(MIN), maxMs = num(MAX))
    }
}

private fun Point.roundEq(o: Point) = x.roundToInt() == o.x.roundToInt() && y.roundToInt() == o.y.roundToInt()

private fun hint(a: MacroAction, screen: Pair<Int, Int>) = when (a) {
    is MacroAction.Tap -> "Con 500 ms o más es una pulsación larga."
    is MacroAction.TapInArea -> "Cada vez toca un punto distinto dentro del rectángulo."
    is MacroAction.Swipe -> if (a.path.isNotEmpty()) {
        "Recorrido curvo grabado. Si cambias inicio o final, pasa a ser recto."
    } else {
        "Más duración = deslizamiento más lento."
    }
    is MacroAction.MultiTouch -> "${a.strokes.size} dedos. Cambiar la duración acelera o frena todo el gesto."
    is MacroAction.Pause -> "Espera un tiempo al azar entre el mínimo y el máximo."
} + " Pantalla: ${screen.first} × ${screen.second} px."

/**
 * Formulario para crear o editar una acción. Si [delayMs] no es nulo (paso de una
 * secuencia) también se edita la espera. [onDelete] muestra el botón Eliminar.
 */
@Composable
fun ActionDialog(
    initial: MacroAction,
    screen: Pair<Int, Int>,
    delayMs: Long? = null,
    onDelete: (() -> Unit)? = null,
    onDismiss: () -> Unit,
    onSave: (MacroAction, Long?) -> Unit,
) {
    var fields by remember(initial) {
        mutableStateOf(
            fieldsOf(initial).let { if (delayMs != null) linkedMapOf(DELAY to delayMs.toString()) + it else it },
        )
    }
    var error by remember(initial) { mutableStateOf<String?>(null) }
    val visual = actionVisual(initial)

    AlertDialog(
        onDismissRequest = onDismiss,
        icon = { AppIcon(visual.icon, null, Modifier.rotate(visual.rotation), tint = MaterialTheme.colorScheme.secondary) },
        title = { Text(initial.label()) },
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
                                shape = MaterialTheme.shapes.small,
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                modifier = Modifier.weight(1f),
                            )
                        }
                        if (row.size == 1) Spacer(Modifier.weight(1f))
                    }
                }
                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            }
        },
        confirmButton = {
            TextButton(onClick = {
                runCatching {
                    val delay = if (delayMs != null) {
                        fields[DELAY]?.toLongOrNull() ?: throw IllegalArgumentException("Falta \"$DELAY\"")
                    } else {
                        null
                    }
                    build(initial, fields - DELAY) to delay
                }
                    .onSuccess { (action, delay) -> onSave(action, delay) }
                    .onFailure { error = it.message ?: "Valores inválidos" }
            }) { Text("Guardar") }
        },
        dismissButton = {
            Row {
                if (onDelete != null) {
                    TextButton(onClick = onDelete) { Text("Eliminar", color = MaterialTheme.colorScheme.error) }
                }
                TextButton(onClick = onDismiss) { Text("Cancelar") }
            }
        },
    )
}

@Composable
private fun PresetButton(label: String, icon: Int, rotation: Float, onClick: () -> Unit) {
    OutlinedButton(onClick = onClick, modifier = Modifier.fillMaxWidth()) {
        AppIcon(icon, null, Modifier.rotate(rotation), size = 18.dp)
        Spacer(Modifier.width(10.dp))
        Text(label, modifier = Modifier.weight(1f))
    }
}

/** Atajos para deslizar con un dedo en una dirección sin escribir coordenadas. */
@Composable
fun SwipePresetDialog(
    screen: Pair<Int, Int>,
    onDismiss: () -> Unit,
    onPick: (MacroAction.Swipe) -> Unit,
) {
    val w = screen.first.toFloat()
    val h = screen.second.toFloat()
    val cx = w / 2
    val cy = h / 2
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Deslizar con un dedo") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                PresetButton("Hacia arriba (avanzar en listas)", R.drawable.ic_swipe, 0f) {
                    onPick(MacroAction.Swipe(Point(cx, h * 0.75f), Point(cx, h * 0.25f), 300))
                }
                PresetButton("Hacia abajo (volver, recargar)", R.drawable.ic_swipe, 180f) {
                    onPick(MacroAction.Swipe(Point(cx, h * 0.25f), Point(cx, h * 0.75f), 300))
                }
                PresetButton("A la izquierda (siguiente)", R.drawable.ic_swipe, 270f) {
                    onPick(MacroAction.Swipe(Point(w * 0.85f, cy), Point(w * 0.15f, cy), 250))
                }
                PresetButton("A la derecha (anterior)", R.drawable.ic_swipe, 90f) {
                    onPick(MacroAction.Swipe(Point(w * 0.15f, cy), Point(w * 0.85f, cy), 250))
                }
                PresetButton("Personalizado", R.drawable.ic_edit, 0f) {
                    onPick(MacroAction.Swipe(Point(cx, h * 0.7f), Point(cx, h * 0.3f), 300))
                }
            }
        },
        confirmButton = {},
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancelar") } },
    )
}

/** Gestos con varios dedos: deslizar con 2 o 3 dedos, pellizcar y separar. */
@Composable
fun MultiPresetDialog(
    screen: Pair<Int, Int>,
    onDismiss: () -> Unit,
    onPick: (MacroAction.MultiTouch) -> Unit,
) {
    var fingers by remember { mutableIntStateOf(2) }
    val w = screen.first.toFloat()
    val h = screen.second.toFloat()
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Gesto con varios dedos") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
                    listOf(2, 3).forEachIndexed { i, n ->
                        SegmentedButton(
                            selected = fingers == n,
                            onClick = { fingers = n },
                            shape = SegmentedButtonDefaults.itemShape(i, 2),
                        ) { Text("$n dedos") }
                    }
                }
                PresetButton("Deslizar hacia arriba", R.drawable.ic_multi, 0f) {
                    onPick(parallelSwipe(fingers, w, h, dx = 0f, dy = -1f))
                }
                PresetButton("Deslizar hacia abajo", R.drawable.ic_multi, 180f) {
                    onPick(parallelSwipe(fingers, w, h, dx = 0f, dy = 1f))
                }
                PresetButton("Deslizar a la izquierda", R.drawable.ic_multi, 270f) {
                    onPick(parallelSwipe(fingers, w, h, dx = -1f, dy = 0f))
                }
                PresetButton("Deslizar a la derecha", R.drawable.ic_multi, 90f) {
                    onPick(parallelSwipe(fingers, w, h, dx = 1f, dy = 0f))
                }
                PresetButton("Pellizcar (alejar)", R.drawable.ic_pinch, 180f) {
                    onPick(pinch(fingers, w, h, closing = true))
                }
                PresetButton("Separar (acercar / zoom)", R.drawable.ic_pinch, 0f) {
                    onPick(pinch(fingers, w, h, closing = false))
                }
            }
        },
        confirmButton = {},
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancelar") } },
    )
}

/** Varios dedos en fila que se mueven juntos en la dirección (dx, dy). */
private fun parallelSwipe(n: Int, w: Float, h: Float, dx: Float, dy: Float): MacroAction.MultiTouch {
    val gap = min(w, h) * 0.14f
    val travelX = w * 0.3f
    val travelY = h * 0.25f
    val cx = w / 2
    val cy = h / 2
    val strokes = (0 until n).map { i ->
        val off = (i - (n - 1) / 2f) * gap
        // Dedos separados en perpendicular a la dirección del movimiento.
        val startX = cx - dx * travelX + if (dx == 0f) off else 0f
        val startY = cy - dy * travelY + if (dy == 0f) off else 0f
        Stroke(
            points = listOf(Point(startX, startY), Point(startX + 2 * dx * travelX, startY + 2 * dy * travelY)),
            startMs = 0,
            durationMs = 350,
        )
    }
    return MacroAction.MultiTouch(strokes)
}

/** Dedos repartidos en círculo que se juntan ([closing]) o se separan desde el centro. */
private fun pinch(n: Int, w: Float, h: Float, closing: Boolean): MacroAction.MultiTouch {
    val outer = min(w, h) * 0.32f
    val inner = min(w, h) * 0.08f
    val cx = w / 2
    val cy = h / 2
    val strokes = (0 until n).map { i ->
        val a = 2 * PI * i / n + if (n == 2) 0.0 else -PI / 2
        fun at(r: Float) = Point(cx + (r * cos(a)).toFloat(), cy + (r * sin(a)).toFloat())
        val (from, to) = if (closing) at(outer) to at(inner) else at(inner) to at(outer)
        Stroke(points = listOf(from, to), startMs = 0, durationMs = 400)
    }
    return MacroAction.MultiTouch(strokes)
}

/** Fila de selección rápida (para el menú "Agregar"). */
@Composable
fun MenuIconLabel(icon: Int, label: String, rotation: Float = 0f) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        AppIcon(icon, null, Modifier.rotate(rotation), size = 20.dp)
        Spacer(Modifier.width(10.dp))
        Text(label)
    }
}
