package com.macroapp.engine

import kotlin.random.Random

/** Acción ya resuelta: coordenadas y tiempos concretos, lista para ejecutarse. */
sealed interface ResolvedAction {
    data class Tap(val point: Point, val durationMs: Long) : ResolvedAction
    data class Swipe(val from: Point, val to: Point, val durationMs: Long) : ResolvedAction
    data class Wait(val durationMs: Long) : ResolvedAction
}

/** Un paso de la macro: esperar [delayMs] y luego ejecutar [action]. */
data class Step(val delayMs: Long, val action: ResolvedAction)

/**
 * Decide cuándo y qué hace la macro en cada ciclo.
 *
 * No depende de Android: el servicio de la app solo llama a [next], espera
 * `delayMs` y ejecuta la acción. Pasar un [random] con semilla hace que la
 * secuencia sea reproducible (útil en pruebas).
 */
class RandomScheduler(
    private val config: MacroConfig,
    private val random: Random = Random.Default,
) {
    private val activeActions = config.actions.filter { it.weight > 0 }
    private val totalWeight = activeActions.sumOf { it.weight }

    /** Retraso hasta el próximo evento, dentro de [IntervalConfig.minDelayMs]..[IntervalConfig.maxDelayMs]. */
    fun nextDelayMs(): Long {
        val interval = config.interval
        return randomLong(interval.minDelayMs, interval.maxDelayMs)
    }

    /** Elige una acción según los pesos y resuelve sus valores aleatorios. */
    fun nextAction(): ResolvedAction = resolve(pickWeighted())

    /** Próximo paso completo: retraso + acción. */
    fun next(): Step = Step(nextDelayMs(), nextAction())

    internal fun pickWeighted(): MacroAction {
        var roll = random.nextInt(totalWeight)
        for (action in activeActions) {
            roll -= action.weight
            if (roll < 0) return action
        }
        error("Inalcanzable: totalWeight=$totalWeight")
    }

    private fun resolve(action: MacroAction): ResolvedAction = when (action) {
        is MacroAction.Tap -> ResolvedAction.Tap(action.point, action.durationMs)
        is MacroAction.TapInArea -> ResolvedAction.Tap(randomPointIn(action.area), action.durationMs)
        is MacroAction.Swipe -> ResolvedAction.Swipe(action.from, action.to, action.durationMs)
        is MacroAction.Pause -> ResolvedAction.Wait(randomLong(action.minMs, action.maxMs))
    }

    private fun randomPointIn(area: Area) = Point(
        x = randomFloat(area.left, area.right),
        y = randomFloat(area.top, area.bottom),
    )

    /** Entero uniforme en [min, max], ambos incluidos. */
    private fun randomLong(min: Long, max: Long): Long =
        if (min == max) min else random.nextLong(min, max + 1)

    private fun randomFloat(min: Float, max: Float): Float =
        if (min == max) min else min + random.nextFloat() * (max - min)
}
