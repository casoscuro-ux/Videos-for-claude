package com.macroapp.engine

/** Punto en la pantalla, en píxeles. */
data class Point(val x: Float, val y: Float)

/** Rectángulo de la pantalla, en píxeles. */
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
 * para que los toques no sean perfectamente regulares.
 */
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
    val minDelayMs: Long get() = maxOf(MIN_DELAY_MS, baseMs - baseMs * jitterPercent / 100)

    /** Retraso máximo posible con este jitter. */
    val maxDelayMs: Long get() = baseMs + baseMs * jitterPercent / 100

    companion object {
        /** Piso de seguridad: nunca más de 20 eventos por segundo. */
        const val MIN_DELAY_MS = 50L

        /** Techo: una hora entre eventos. */
        const val MAX_DELAY_MS = 3_600_000L
    }
}

/**
 * Una acción que la macro puede elegir en cada ciclo.
 *
 * [weight] es la probabilidad relativa: con pesos 3 y 1, la primera sale ~75 % de las veces.
 * Peso 0 desactiva la acción sin borrarla.
 */
sealed interface MacroAction {
    val weight: Int

    /** Toque en un punto fijo. */
    data class Tap(
        val point: Point,
        val durationMs: Long = DEFAULT_TAP_MS,
        override val weight: Int = 1,
    ) : MacroAction

    /** Toque en un punto al azar dentro de [area]. */
    data class TapInArea(
        val area: Area,
        val durationMs: Long = DEFAULT_TAP_MS,
        override val weight: Int = 1,
    ) : MacroAction

    /** Deslizamiento de [from] a [to]. */
    data class Swipe(
        val from: Point,
        val to: Point,
        val durationMs: Long = 300,
        override val weight: Int = 1,
    ) : MacroAction

    /** Pausa extra de duración aleatoria entre [minMs] y [maxMs], sin tocar nada. */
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
    }
}

/** Configuración completa de una macro. */
data class MacroConfig(
    val name: String,
    val interval: IntervalConfig,
    val actions: List<MacroAction>,
) {
    init {
        require(actions.isNotEmpty()) { "La macro necesita al menos una acción" }
        require(actions.all { it.weight >= 0 }) { "Los pesos no pueden ser negativos" }
        require(actions.any { it.weight > 0 }) { "Al menos una acción debe tener peso mayor que 0" }
    }
}
