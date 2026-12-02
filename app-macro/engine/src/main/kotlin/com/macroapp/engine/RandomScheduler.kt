package com.macroapp.engine

import kotlin.random.Random

/** Un dedo ya resuelto: puntos concretos y tiempos dentro del gesto. */
data class ResolvedStroke(val points: List<Point>, val startMs: Long, val durationMs: Long)

/** Acción ya resuelta: coordenadas y tiempos concretos, lista para ejecutarse. */
sealed interface ResolvedAction {
    data class Tap(val point: Point, val durationMs: Long) : ResolvedAction

    /** Deslizamiento por [points] (al menos 2), a velocidad uniforme durante [durationMs]. */
    data class Swipe(val points: List<Point>, val durationMs: Long) : ResolvedAction {
        constructor(from: Point, to: Point, durationMs: Long) : this(listOf(from, to), durationMs)

        val from: Point get() = points.first()
        val to: Point get() = points.last()
    }

    /** Varios dedos a la vez. */
    data class Multi(val strokes: List<ResolvedStroke>) : ResolvedAction

    data class Wait(val durationMs: Long) : ResolvedAction
}

/** Un paso de la macro: esperar [delayMs] y luego ejecutar [action]. */
data class Step(val delayMs: Long, val action: ResolvedAction)

/**
 * Decide cuándo y qué hace la macro.
 *
 * No depende de Android: el servicio de la app llama a [next], espera `delayMs`,
 * ejecuta la acción y repite hasta que [next] devuelva `null`.
 */
interface Scheduler {
    /** Próximo paso, o `null` si la macro terminó sus repeticiones. */
    fun next(): Step?

    companion object {
        /** Crea el scheduler adecuado al modo de la macro. Falla si la macro no es reproducible. */
        fun create(config: MacroConfig, random: Random = Random.Default): Scheduler = when (config.mode) {
            PlaybackMode.RANDOM -> RandomScheduler(config, random)
            PlaybackMode.SEQUENCE -> SequenceScheduler(config, random)
        }
    }
}

/**
 * Resuelve los valores aleatorios de una acción (zona, variación de posición, pausas).
 * [positionJitterPx] es la variación global de la macro; se suma a la de cada acción.
 */
internal class ActionResolver(private val random: Random, private val positionJitterPx: Float = 0f) {

    fun resolve(action: MacroAction): ResolvedAction = when (action) {
        is MacroAction.Tap -> ResolvedAction.Tap(
            shift(action.point, offset(action.jitterPx + positionJitterPx)),
            action.durationMs,
        )
        // La zona ya elige un punto al azar; la variación global no aplica.
        is MacroAction.TapInArea -> ResolvedAction.Tap(randomPointIn(action.area), action.durationMs)
        is MacroAction.Swipe -> {
            // Inicio y final se mueven por separado; los puntos intermedios se interpolan.
            val j = action.jitterPx + positionJitterPx
            val start = offset(j)
            val end = offset(j)
            val pts = action.points
            val last = pts.lastIndex
            ResolvedAction.Swipe(
                pts.mapIndexed { i, p ->
                    val t = i.toFloat() / last
                    shift(p, Point(start.x + (end.x - start.x) * t, start.y + (end.y - start.y) * t))
                },
                action.durationMs,
            )
        }
        is MacroAction.MultiTouch -> {
            // Un solo desplazamiento para todos los dedos: la forma del gesto se conserva.
            val d = offset(action.jitterPx + positionJitterPx)
            ResolvedAction.Multi(
                action.strokes.map { s ->
                    ResolvedStroke(s.points.map { shift(it, d) }, s.startMs, s.durationMs)
                },
            )
        }
        is MacroAction.Pause -> ResolvedAction.Wait(randomLong(action.minMs, action.maxMs))
    }

    /** Retraso [base ± pct %], nunca menor que [IntervalConfig.MIN_DELAY_MS]. */
    fun jitteredDelay(baseMs: Long, jitterPercent: Int): Long {
        val range = IntervalConfig.jitterRange(baseMs, jitterPercent)
        return randomLong(range.first, range.last)
    }

    private fun offset(px: Float): Point =
        if (px == 0f) Point(0f, 0f) else Point(randomFloat(-px, px), randomFloat(-px, px))

    private fun shift(p: Point, d: Point): Point =
        if (d.x == 0f && d.y == 0f) p else Point((p.x + d.x).coerceAtLeast(0f), (p.y + d.y).coerceAtLeast(0f))

    private fun randomPointIn(area: Area) = Point(
        x = randomFloat(area.left, area.right),
        y = randomFloat(area.top, area.bottom),
    )

    /** Entero uniforme en [min, max], ambos incluidos. */
    fun randomLong(min: Long, max: Long): Long =
        if (min == max) min else random.nextLong(min, max + 1)

    private fun randomFloat(min: Float, max: Float): Float =
        if (min == max) min else min + random.nextFloat() * (max - min)
}

/**
 * Modo aleatorio: cada [IntervalConfig.baseMs] ± jitter elige una acción según su peso.
 * Pasar un [random] con semilla hace que la secuencia sea reproducible (útil en pruebas).
 */
class RandomScheduler(
    private val config: MacroConfig,
    random: Random = Random.Default,
) : Scheduler {
    private val resolver = ActionResolver(random, config.positionJitterPx)
    private val rng = random
    private val activeActions = config.actions.filter { it.weight > 0 }
    private val totalWeight = activeActions.sumOf { it.weight }
    private var emitted = 0

    init {
        require(config.mode == PlaybackMode.RANDOM) { "RandomScheduler requiere modo RANDOM" }
        require(config.isPlayable) { config.problems().joinToString() }
    }

    /** Retraso hasta el próximo evento, dentro de [IntervalConfig.minDelayMs]..[IntervalConfig.maxDelayMs]. */
    fun nextDelayMs(): Long = resolver.jitteredDelay(config.interval.baseMs, config.interval.jitterPercent)

    /** Elige una acción según los pesos y resuelve sus valores aleatorios. */
    fun nextAction(): ResolvedAction = resolver.resolve(pickWeighted())

    override fun next(): Step? {
        if (config.repeat > 0 && emitted >= config.repeat) return null
        emitted++
        return Step(nextDelayMs(), nextAction())
    }

    internal fun pickWeighted(): MacroAction {
        var roll = rng.nextInt(totalWeight)
        for (action in activeActions) {
            roll -= action.weight
            if (roll < 0) return action
        }
        error("Inalcanzable: totalWeight=$totalWeight")
    }
}

/**
 * Modo secuencia: reproduce [MacroConfig.steps] en orden, con sus retrasos ± jitter,
 * y vuelve a empezar al terminar (hasta [MacroConfig.repeat] vueltas, o sin fin si es 0).
 */
class SequenceScheduler(
    private val config: MacroConfig,
    random: Random = Random.Default,
) : Scheduler {
    private val resolver = ActionResolver(random, config.positionJitterPx)
    private var index = 0
    private var loops = 0

    init {
        require(config.mode == PlaybackMode.SEQUENCE) { "SequenceScheduler requiere modo SEQUENCE" }
        require(config.isPlayable) { config.problems().joinToString() }
    }

    override fun next(): Step? {
        if (index == config.steps.size) {
            loops++
            if (config.repeat > 0 && loops >= config.repeat) return null
            index = 0
        }
        val step = config.steps[index++]
        return Step(
            delayMs = resolver.jitteredDelay(step.delayMs, config.interval.jitterPercent),
            action = resolver.resolve(step.action),
        )
    }
}

/** El gesto tal cual, sin variación al azar (para repetir en vivo lo que se acaba de grabar). */
fun MacroAction.resolveExact(): ResolvedAction? = when (this) {
    is MacroAction.Pause, is MacroAction.TapInArea -> null
    is MacroAction.Tap -> ResolvedAction.Tap(point, durationMs)
    is MacroAction.Swipe -> ResolvedAction.Swipe(points, durationMs)
    is MacroAction.MultiTouch -> ResolvedAction.Multi(strokes.map { ResolvedStroke(it.points, it.startMs, it.durationMs) })
}
