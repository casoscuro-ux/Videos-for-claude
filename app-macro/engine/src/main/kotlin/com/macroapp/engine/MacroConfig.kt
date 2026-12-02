package com.macroapp.engine

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import java.util.UUID

/** Punto en la pantalla, en píxeles. */
@Serializable
data class Point(val x: Float, val y: Float)

/** Rectángulo de la pantalla, en píxeles. */
@Serializable
data class Area(val left: Float, val top: Float, val right: Float, val bottom: Float) {
    init {
        require(right >= left) { "right ($right) debe ser >= left ($left)" }
        require(bottom >= top) { "bottom ($bottom) debe ser >= top ($top)" }
    }

    operator fun contains(p: Point): Boolean =
        p.x in left..right && p.y in top..bottom
}

/**
 * Cada cuánto se dispara un evento.
 *
 * El retraso real es [baseMs] ± [jitterPercent] %, elegido al azar en cada ciclo,
 * para que los toques no sean perfectamente regulares. En modo secuencia solo se
 * usa [jitterPercent], aplicado a los retrasos grabados.
 */
@Serializable
data class IntervalConfig(val baseMs: Long, val jitterPercent: Int = 0) {
    init {
        require(baseMs in MIN_DELAY_MS..MAX_DELAY_MS) {
            "baseMs debe estar entre $MIN_DELAY_MS y $MAX_DELAY_MS (recibido $baseMs)"
        }
        require(jitterPercent in 0..100) {
            "jitterPercent debe estar entre 0 y 100 (recibido $jitterPercent)"
        }
    }

    /** Retraso mínimo posible con este jitter. */
    val minDelayMs: Long get() = jitterRange(baseMs, jitterPercent).first

    /** Retraso máximo posible con este jitter. */
    val maxDelayMs: Long get() = jitterRange(baseMs, jitterPercent).last

    companion object {
        /** Piso de seguridad: nunca más de 20 eventos por segundo. */
        const val MIN_DELAY_MS = 50L

        /** Techo: una hora entre eventos. */
        const val MAX_DELAY_MS = 3_600_000L

        /** Rango [base ± pct %], nunca por debajo de [MIN_DELAY_MS]. */
        fun jitterRange(baseMs: Long, jitterPercent: Int): LongRange {
            val delta = baseMs * jitterPercent / 100
            val max = maxOf(MIN_DELAY_MS, baseMs + delta)
            return maxOf(MIN_DELAY_MS, baseMs - delta)..max
        }
    }
}

/**
 * Un dedo dentro de un [MacroAction.MultiTouch]: recorre [points] (uno solo = mantener
 * presionado) empezando [startMs] después del inicio del gesto y durante [durationMs].
 */
@Serializable
data class Stroke(
    val points: List<Point>,
    val startMs: Long = 0,
    val durationMs: Long,
) {
    init {
        require(points.isNotEmpty()) { "Un dedo necesita al menos un punto" }
        require(startMs >= 0) { "startMs no puede ser negativo" }
        requireGestureDuration(durationMs)
    }
}

/** Límite de Android para un gesto (GestureDescription.getMaxGestureDuration). */
const val MAX_GESTURE_MS = 60_000L

internal fun requireGestureDuration(ms: Long) =
    require(ms in 1..MAX_GESTURE_MS) { "La duración del gesto debe estar entre 1 y $MAX_GESTURE_MS ms (recibido $ms)" }

/**
 * Una acción que la macro puede ejecutar.
 *
 * [weight] solo se usa en modo aleatorio y es la probabilidad relativa: con pesos 3 y 1,
 * la primera sale ~75 % de las veces. Peso 0 desactiva la acción sin borrarla.
 */
@Serializable
sealed interface MacroAction {
    val weight: Int

    /**
     * Toque en un punto. Con [durationMs] largo (ej. 800) es una pulsación prolongada.
     * [jitterPx] mueve el punto al azar hasta esa distancia en cada eje.
     */
    @Serializable
    @SerialName("tap")
    data class Tap(
        val point: Point,
        val durationMs: Long = DEFAULT_TAP_MS,
        val jitterPx: Float = 0f,
        override val weight: Int = 1,
    ) : MacroAction {
        init {
            requireGestureDuration(durationMs)
            require(jitterPx >= 0f) { "jitterPx no puede ser negativo" }
        }
    }

    /** Toque en un punto al azar dentro de [area]. */
    @Serializable
    @SerialName("tapInArea")
    data class TapInArea(
        val area: Area,
        val durationMs: Long = DEFAULT_TAP_MS,
        override val weight: Int = 1,
    ) : MacroAction {
        init {
            requireGestureDuration(durationMs)
        }
    }

    /**
     * Deslizamiento de [from] a [to] (para desplazar listas, pasar páginas, etc.).
     * [path] son puntos intermedios opcionales (un deslizamiento curvo grabado); vacío = recto.
     * [jitterPx] mueve el inicio y el final al azar hasta esa distancia en cada eje.
     */
    @Serializable
    @SerialName("swipe")
    data class Swipe(
        val from: Point,
        val to: Point,
        val durationMs: Long = DEFAULT_SWIPE_MS,
        val jitterPx: Float = 0f,
        override val weight: Int = 1,
        val path: List<Point> = emptyList(),
    ) : MacroAction {
        init {
            requireGestureDuration(durationMs)
            require(jitterPx >= 0f) { "jitterPx no puede ser negativo" }
        }

        /** Todos los puntos del recorrido, de [from] a [to]. */
        val points: List<Point> get() = listOf(from) + path + to
    }

    /**
     * Gesto con varios dedos a la vez (deslizar con 2–3 dedos, pellizcar, etc.).
     * Cada [Stroke] es un dedo. La variación de posición mueve todo el gesto junto,
     * así su forma se conserva.
     */
    @Serializable
    @SerialName("multi")
    data class MultiTouch(
        val strokes: List<Stroke>,
        val jitterPx: Float = 0f,
        override val weight: Int = 1,
    ) : MacroAction {
        init {
            require(strokes.size in 1..MAX_STROKES) { "Un gesto admite de 1 a $MAX_STROKES dedos (recibido ${strokes.size})" }
            require(jitterPx >= 0f) { "jitterPx no puede ser negativo" }
            require(totalDurationMs <= MAX_GESTURE_MS) { "El gesto dura más de $MAX_GESTURE_MS ms" }
        }

        /** Desde que empieza el primer dedo hasta que se levanta el último. */
        val totalDurationMs: Long get() = strokes.maxOf { it.startMs + it.durationMs }
    }

    /** Pausa extra de duración aleatoria entre [minMs] y [maxMs], sin tocar nada. */
    @Serializable
    @SerialName("pause")
    data class Pause(
        val minMs: Long,
        val maxMs: Long,
        override val weight: Int = 1,
    ) : MacroAction {
        init {
            require(minMs in 0..maxMs) { "Pausa inválida: minMs=$minMs, maxMs=$maxMs" }
        }
    }

    companion object {
        const val DEFAULT_TAP_MS = 50L
        const val DEFAULT_SWIPE_MS = 300L

        /** Límite de Android para un gesto (GestureDescription.getMaxGestureDuration). */
        const val MAX_GESTURE_MS = com.macroapp.engine.MAX_GESTURE_MS

        /** Dedos máximos del motor; el servicio además respeta GestureDescription.getMaxStrokeCount(). */
        const val MAX_STROKES = 10
    }
}

/** Cómo se eligen las acciones. */
@Serializable
enum class PlaybackMode {
    /** Cada [IntervalConfig.baseMs] ± jitter se elige una acción al azar según su peso. */
    RANDOM,

    /** Se reproducen los pasos en orden (por ejemplo, una grabación), con sus propios retrasos. */
    SEQUENCE,
}

/** Paso de una secuencia: esperar [delayMs] y luego ejecutar [action]. */
@Serializable
data class SequenceStep(val delayMs: Long, val action: MacroAction) {
    init {
        require(delayMs >= 0) { "delayMs no puede ser negativo" }
    }
}

/**
 * Configuración completa de una macro.
 *
 * Se permite guardar macros incompletas (borradores); [problems] dice qué falta para
 * poder reproducirla.
 */
@Serializable
data class MacroConfig(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val mode: PlaybackMode = PlaybackMode.RANDOM,
    val interval: IntervalConfig = IntervalConfig(1000),
    /** Acciones del modo aleatorio. */
    val actions: List<MacroAction> = emptyList(),
    /** Pasos del modo secuencia. */
    val steps: List<SequenceStep> = emptyList(),
    /** 0 = sin fin. Aleatorio: cantidad de eventos. Secuencia: cantidad de vueltas completas. */
    val repeat: Int = 0,
    /**
     * Variación aleatoria de posición, en píxeles, para TODOS los toques y deslizamientos
     * (en ambos modos). Se suma al `jitterPx` propio de cada acción. Simula un dedo real,
     * que nunca toca exactamente el mismo punto.
     */
    val positionJitterPx: Float = 0f,
) {
    init {
        require(repeat >= 0) { "repeat no puede ser negativo" }
        require(positionJitterPx in 0f..MAX_POSITION_JITTER_PX) {
            "positionJitterPx debe estar entre 0 y $MAX_POSITION_JITTER_PX (recibido $positionJitterPx)"
        }
    }

    companion object {
        const val MAX_POSITION_JITTER_PX = 200f
    }

    /** Motivos por los que no se puede reproducir; vacío si está lista. */
    fun problems(): List<String> = buildList {
        when (mode) {
            PlaybackMode.RANDOM -> {
                if (actions.isEmpty()) add("Agrega al menos una acción")
                else if (actions.none { it.weight > 0 }) add("Al menos una acción debe tener probabilidad mayor que 0")
                else if (actions.filter { it.weight > 0 }.all { it is MacroAction.Pause }) {
                    add("Las acciones activas son solo pausas: agrega un toque o deslizamiento")
                }
            }
            PlaybackMode.SEQUENCE -> {
                if (steps.isEmpty()) add("Graba o agrega al menos un paso")
                else if (steps.all { it.action is MacroAction.Pause }) add("La secuencia necesita al menos un toque o deslizamiento")
            }
        }
    }

    val isPlayable: Boolean get() = problems().isEmpty()
}
