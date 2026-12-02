package com.macroapp.ui

import android.content.Context
import android.os.Build
import android.view.WindowManager
import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.macroapp.R
import com.macroapp.engine.MacroAction
import com.macroapp.engine.PlaybackMode
import com.macroapp.engine.Point
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.roundToInt

/** Ícono vectorial propio de la app. */
@Composable
fun AppIcon(
    @DrawableRes icon: Int,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    tint: Color = LocalContentColor.current,
    size: Dp = 22.dp,
) {
    Icon(painterResource(icon), contentDescription, modifier.size(size), tint = tint)
}

/** Cuadro redondeado de color sólido con un ícono, para reconocer cada tipo de un vistazo. */
@Composable
fun IconBadge(
    @DrawableRes icon: Int,
    background: Color,
    tint: Color,
    size: Dp = 36.dp,
    rotation: Float = 0f,
) {
    Box(
        Modifier.size(size).background(background, RoundedCornerShape(size / 3.2f)),
        contentAlignment = Alignment.Center,
    ) {
        AppIcon(icon, null, Modifier.rotate(rotation), tint = tint, size = size * 0.56f)
    }
}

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
    suffix: String? = null,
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
        suffix = suffix?.let { { Text(it) } },
        isError = error,
        singleLine = true,
        shape = MaterialTheme.shapes.small,
        textStyle = MaterialTheme.typography.bodyLarge,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
        modifier = modifier,
    )
}

/** Ícono, rotación (para flechas) y si es "fuerte" (color de acento) para cada tipo de acción. */
data class ActionVisual(@DrawableRes val icon: Int, val rotation: Float = 0f)

fun actionVisual(action: MacroAction): ActionVisual = when (action) {
    is MacroAction.Tap -> ActionVisual(if (action.durationMs >= LONG_PRESS_MS) R.drawable.ic_long_press else R.drawable.ic_tap)
    is MacroAction.TapInArea -> ActionVisual(R.drawable.ic_zone)
    is MacroAction.Swipe -> ActionVisual(R.drawable.ic_swipe, arrowRotation(action.from, action.to))
    is MacroAction.MultiTouch -> {
        val s = action.strokes.first().points
        if (isPinch(action)) ActionVisual(R.drawable.ic_pinch) else ActionVisual(R.drawable.ic_multi, arrowRotation(s.first(), s.last()))
    }
    is MacroAction.Pause -> ActionVisual(R.drawable.ic_hourglass)
}

@DrawableRes
fun modeIcon(mode: PlaybackMode) = when (mode) {
    PlaybackMode.RANDOM -> R.drawable.ic_shuffle
    PlaybackMode.SEQUENCE -> R.drawable.ic_list
}

/** "1500 ms" → "1.5 s"; valores cortos se quedan en ms. */
fun formatMs(ms: Long): String = when {
    ms < 1000 -> "$ms ms"
    ms % 1000 == 0L -> "${ms / 1000} s"
    else -> "%.1f s".format(ms / 1000.0)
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
    is MacroAction.MultiTouch -> copy(weight = w)
    is MacroAction.Pause -> copy(weight = w)
}

private const val LONG_PRESS_MS = 400L

private fun Point.fmt() = "${x.roundToInt()}, ${y.roundToInt()}"

/** Título corto de una acción. */
fun MacroAction.label(): String = when (this) {
    is MacroAction.Tap -> if (durationMs >= LONG_PRESS_MS) "Pulsación larga" else "Toque"
    is MacroAction.TapInArea -> "Toque en zona"
    is MacroAction.Swipe -> "Deslizar " + directionWord(from, to) + if (path.isNotEmpty()) " (curvo)" else ""
    is MacroAction.MultiTouch -> {
        val n = strokes.size
        when {
            n == 1 -> "Gesto"
            isPinch(this) -> if (pinchCloses(this)) "Pellizcar ($n dedos)" else "Separar ($n dedos)"
            else -> {
                val s = strokes.first().points
                if (s.size > 1) "Deslizar $n dedos ${directionWord(s.first(), s.last())}" else "$n dedos a la vez"
            }
        }
    }
    is MacroAction.Pause -> "Pausa"
}

/** Detalle de una acción (coordenadas, tiempos) en una línea. */
fun MacroAction.describe(): String = when (this) {
    is MacroAction.Tap -> buildString {
        append("(${point.fmt()})")
        if (durationMs >= LONG_PRESS_MS) append(" · ${formatMs(durationMs)}")
        if (jitterPx > 0) append(" · ±${jitterPx.roundToInt()} px extra")
    }
    is MacroAction.TapInArea -> "(${Point(area.left, area.top).fmt()}) a (${Point(area.right, area.bottom).fmt()})"
    is MacroAction.Swipe -> buildString {
        append("(${from.fmt()}) a (${to.fmt()}) · ${formatMs(durationMs)}")
        if (jitterPx > 0) append(" · ±${jitterPx.roundToInt()} px extra")
    }
    is MacroAction.MultiTouch -> "${strokes.size} dedos · ${formatMs(totalDurationMs)}"
    is MacroAction.Pause -> "${formatMs(minMs)} a ${formatMs(maxMs)}"
}

private fun directionWord(from: Point, to: Point): String {
    val dx = to.x - from.x
    val dy = to.y - from.y
    return if (abs(dy) >= abs(dx)) {
        if (dy < 0) "arriba" else "abajo"
    } else {
        if (dx < 0) "a la izquierda" else "a la derecha"
    }
}

/** Rotación del ícono de flecha (que apunta hacia arriba) para que siga la dirección. */
private fun arrowRotation(from: Point, to: Point): Float {
    val dx = to.x - from.x
    val dy = to.y - from.y
    if (dx == 0f && dy == 0f) return 0f
    return Math.toDegrees(atan2(dx.toDouble(), -dy.toDouble())).toFloat()
}

private fun dist(a: Point, b: Point) = kotlin.math.hypot(a.x - b.x, a.y - b.y)

/** Dos o más dedos que se acercan o alejan entre sí (más que lo que se desplazan juntos). */
private fun isPinch(m: MacroAction.MultiTouch): Boolean {
    if (m.strokes.size < 2) return false
    val a = m.strokes[0].points
    val b = m.strokes[1].points
    val change = abs(dist(a.last(), b.last()) - dist(a.first(), b.first()))
    return change > 80f
}

private fun pinchCloses(m: MacroAction.MultiTouch): Boolean {
    val a = m.strokes[0].points
    val b = m.strokes[1].points
    return dist(a.last(), b.last()) < dist(a.first(), b.first())
}
