package com.macroapp.ui

import android.content.Context
import android.os.Build
import android.view.WindowManager
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.macroapp.engine.MacroAction
import com.macroapp.engine.PlaybackMode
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
        supportingText = if (error) {
            { Text("Entre ${range.first} y ${range.last}") }
        } else {
            null
        },
        singleLine = true,
        shape = MaterialTheme.shapes.small,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
        modifier = modifier,
    )
}

/** Círculo de color suave con un emoji o símbolo dentro. */
@Composable
fun EmojiBadge(symbol: String, color: Color, size: Dp = 42.dp) {
    Box(
        Modifier.size(size).background(color.copy(alpha = 0.16f), CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Text(symbol, fontSize = (size.value * 0.45f).sp, color = color)
    }
}

/** Etiqueta pequeña tipo píldora con un dato (ej. "⏱ 1 s ±20 %"). */
@Composable
fun InfoChip(text: String, modifier: Modifier = Modifier) {
    Surface(
        shape = RoundedCornerShape(50),
        color = MaterialTheme.colorScheme.surfaceContainerHigh,
        modifier = modifier,
    ) {
        Text(
            text,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
        )
    }
}

/** Tarjeta de sección con encabezado (símbolo + título + texto de ayuda). */
@Composable
fun SectionCard(
    symbol: String,
    title: String,
    color: Color,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    trailing: @Composable (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.large,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                EmojiBadge(symbol, color, size = 36.dp)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(title, style = MaterialTheme.typography.titleMedium)
                    subtitle?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                trailing?.invoke()
            }
            content()
        }
    }
}

/** Símbolo y color de cada tipo de acción, para reconocerlas de un vistazo. */
@Composable
fun actionVisual(action: MacroAction): Pair<String, Color> = when (action) {
    is MacroAction.Tap -> (if (action.durationMs >= 400) "✋" else "👆") to MaterialTheme.colorScheme.primary
    is MacroAction.TapInArea -> "🎯" to MaterialTheme.colorScheme.tertiary
    is MacroAction.Swipe -> direction(action.from, action.to) to MaterialTheme.colorScheme.secondary
    is MacroAction.Pause -> "⏸" to Amber
}

fun modeSymbol(mode: PlaybackMode) = when (mode) {
    PlaybackMode.RANDOM -> "🎲"
    PlaybackMode.SEQUENCE -> "🔴"
}

/** "1500 ms" → "1,5 s"; valores cortos se quedan en ms. */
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
    is MacroAction.Pause -> copy(weight = w)
}

private fun Point.fmt() = "(${x.roundToInt()}, ${y.roundToInt()})"

/** Título corto de una acción. */
fun MacroAction.label(): String = when (this) {
    is MacroAction.Tap -> if (durationMs >= 400) "Pulsación larga" else "Toque"
    is MacroAction.TapInArea -> "Toque al azar en zona"
    is MacroAction.Swipe -> "Deslizar " + when (direction(from, to)) {
        "↑" -> "hacia arriba"
        "↓" -> "hacia abajo"
        "←" -> "a la izquierda"
        else -> "a la derecha"
    }
    is MacroAction.Pause -> "Pausa"
}

/** Detalle de una acción (coordenadas, tiempos). */
fun MacroAction.describe(): String = when (this) {
    is MacroAction.Tap -> buildString {
        append(point.fmt())
        if (durationMs >= 400) append(" · ${formatMs(durationMs)}")
        if (jitterPx > 0) append(" · ±${jitterPx.roundToInt()} px extra")
    }
    is MacroAction.TapInArea ->
        "${Point(area.left, area.top).fmt()} – ${Point(area.right, area.bottom).fmt()}"
    is MacroAction.Swipe -> buildString {
        append("${from.fmt()} → ${to.fmt()} · ${formatMs(durationMs)}")
        if (jitterPx > 0) append(" · ±${jitterPx.roundToInt()} px extra")
    }
    is MacroAction.Pause -> "${formatMs(minMs)} a ${formatMs(maxMs)}"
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
