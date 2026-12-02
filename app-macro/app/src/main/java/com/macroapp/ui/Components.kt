package com.macroapp.ui

import android.content.Context
import android.os.Build
import android.view.WindowManager
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import com.macroapp.engine.MacroAction
import com.macroapp.engine.Point
import kotlin.math.abs
import kotlin.math.roundToInt

/**
 * Campo numérico que solo informa valores válidos (dentro de [range]); mientras el texto
 * es inválido lo marca en rojo y no guarda nada.
 */
@Composable
fun NumberField(
    label: String,
    value: Long,
    range: LongRange,
    onValue: (Long) -> Unit,
    modifier: Modifier = Modifier,
) {
    var text by remember { mutableStateOf(value.toString()) }
    LaunchedEffect(value) {
        if (text.toLongOrNull() != value) text = value.toString()
    }
    val parsed = text.toLongOrNull()
    val error = parsed == null || parsed !in range
    OutlinedTextField(
        value = text,
        onValueChange = { raw ->
            text = raw.filter(Char::isDigit).take(9)
            text.toLongOrNull()?.takeIf { it in range }?.let(onValue)
        },
        label = { Text(label) },
        isError = error,
        supportingText = if (error) {
            { Text("Entre ${range.first} y ${range.last}") }
        } else {
            null
        },
        singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
        modifier = modifier,
    )
}

/** Tamaño real de la pantalla en píxeles (ancho, alto), incluidas las barras del sistema. */
fun screenSizePx(context: Context): Pair<Int, Int> {
    val wm = context.getSystemService(WindowManager::class.java)
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        val b = wm.maximumWindowMetrics.bounds
        b.width() to b.height()
    } else {
        val m = android.util.DisplayMetrics()
        @Suppress("DEPRECATION")
        wm.defaultDisplay.getRealMetrics(m)
        m.widthPixels to m.heightPixels
    }
}

fun MacroAction.withWeight(w: Int): MacroAction = when (this) {
    is MacroAction.Tap -> copy(weight = w)
    is MacroAction.TapInArea -> copy(weight = w)
    is MacroAction.Swipe -> copy(weight = w)
    is MacroAction.Pause -> copy(weight = w)
}

private fun Point.fmt() = "(${x.roundToInt()}, ${y.roundToInt()})"

/** Descripción corta de una acción para mostrar en la lista. */
fun MacroAction.describe(): String = when (this) {
    is MacroAction.Tap -> buildString {
        append(if (durationMs >= 400) "Pulsación larga en " else "Toque en ")
        append(point.fmt())
        if (durationMs >= 400) append(", $durationMs ms")
        if (jitterPx > 0) append(" ±${jitterPx.roundToInt()} px")
    }
    is MacroAction.TapInArea ->
        "Toque al azar en zona ${Point(area.left, area.top).fmt()}–${Point(area.right, area.bottom).fmt()}"
    is MacroAction.Swipe -> buildString {
        append("Deslizar ${direction(from, to)} ${from.fmt()} → ${to.fmt()}, $durationMs ms")
        if (jitterPx > 0) append(" ±${jitterPx.roundToInt()} px")
    }
    is MacroAction.Pause -> "Pausa de $minMs a $maxMs ms"
}

private fun direction(from: Point, to: Point): String {
    val dx = to.x - from.x
    val dy = to.y - from.y
    return if (abs(dy) >= abs(dx)) {
        if (dy < 0) "↑" else "↓"
    } else {
        if (dx < 0) "←" else "→"
    }
}
