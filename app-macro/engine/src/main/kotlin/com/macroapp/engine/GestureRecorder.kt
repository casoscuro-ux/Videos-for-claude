package com.macroapp.engine

import kotlin.math.hypot

/**
 * Convierte lo que el usuario hace en pantalla (uno o varios dedos) en pasos de una secuencia.
 *
 * Recibe los eventos de cada dedo por separado ([pointerDown], [pointerMove], [pointerUp]).
 * Un gesto empieza cuando baja el primer dedo y termina cuando se levanta el último:
 * - 1 dedo sin moverse → toque (o pulsación larga si dura).
 * - 1 dedo que se mueve → deslizamiento, con su recorrido (curvas incluidas).
 * - 2 o más dedos → gesto multitáctil, cada dedo con su recorrido y sus tiempos.
 *
 * El retraso de cada paso es el tiempo entre el final del gesto anterior y el inicio
 * de este (o desde [startedAtMs] para el primero).
 */
class GestureRecorder(
    private val startedAtMs: Long,
    private val touchSlopPx: Float = DEFAULT_TOUCH_SLOP_PX,
    private val minTapMs: Long = MIN_TAP_MS,
    private val maxStrokes: Int = MacroAction.MAX_STROKES,
) {
    private class Track(val startMs: Long, first: Point) {
        val points = mutableListOf(first)
        var endMs = startMs
    }

    private val recorded = mutableListOf<SequenceStep>()
    private var lastEndMs = startedAtMs

    /** Dedos que están tocando ahora (id de puntero → recorrido). */
    private val active = LinkedHashMap<Int, Track>()

    /** Dedos del gesto actual que ya se levantaron. */
    private val finished = mutableListOf<Track>()
    private var gestureStartMs = 0L
    private var pausedAtMs: Long? = null

    /** `true` mientras la grabación está en pausa (el usuario usa la app libremente). */
    val paused: Boolean get() = pausedAtMs != null

    val steps: List<SequenceStep> get() = recorded.toList()

    /** `true` mientras haya al menos un dedo en la pantalla. */
    val inGesture: Boolean get() = active.isNotEmpty()

    fun pointerDown(pointerId: Int, timeMs: Long, p: Point) {
        if (paused) return
        if (active.isEmpty() && finished.isEmpty()) gestureStartMs = timeMs
        if (active.size + finished.size >= maxStrokes) return // dedos de más: se ignoran
        active[pointerId] = Track(timeMs, p)
    }

    fun pointerMove(pointerId: Int, timeMs: Long, p: Point) {
        val t = active[pointerId] ?: return
        t.points += p
        t.endMs = timeMs
    }

    /**
     * Se levantó un dedo. Si era el último, devuelve la acción reconocida (y la guarda
     * como paso); si quedan dedos en la pantalla, devuelve `null`.
     */
    fun pointerUp(pointerId: Int, timeMs: Long, p: Point): MacroAction? {
        val t = active.remove(pointerId) ?: return null
        if (t.points.last() != p) t.points += p
        t.endMs = timeMs
        finished += t
        if (active.isNotEmpty()) return null
        return finishGesture()
    }

    /** Descarta el gesto en curso (por ejemplo, si el sistema canceló el toque). */
    fun cancel() {
        active.clear()
        finished.clear()
    }

    /** Pausa la grabación: el tiempo en pausa no cuenta como espera entre gestos. */
    fun pause(timeMs: Long) {
        if (pausedAtMs != null) return
        cancel()
        pausedAtMs = timeMs
    }

    fun resume(timeMs: Long) {
        val since = pausedAtMs ?: return
        lastEndMs += (timeMs - since).coerceAtLeast(0)
        pausedAtMs = null
    }

    /** Atajo para un gesto de un solo dedo: abajo en [down], arriba en [up]. */
    fun onGesture(downAtMs: Long, down: Point, upAtMs: Long, up: Point): MacroAction {
        require(upAtMs >= downAtMs) { "El gesto termina antes de empezar" }
        pointerDown(0, downAtMs, down)
        return pointerUp(0, upAtMs, up)!!
    }

    private fun finishGesture(): MacroAction {
        val tracks = finished.sortedBy { it.startMs }
        finished.clear()
        val endMs = tracks.maxOf { it.endMs }
        val action = if (tracks.size == 1) single(tracks[0]) else multi(tracks)
        recorded += SequenceStep(delayMs = (gestureStartMs - lastEndMs).coerceAtLeast(0), action = action)
        lastEndMs = endMs
        return action
    }

    private fun moved(t: Track): Boolean {
        val first = t.points.first()
        return t.points.any { hypot(it.x - first.x, it.y - first.y) > touchSlopPx }
    }

    private fun duration(t: Track) = (t.endMs - t.startMs).coerceIn(1, MacroAction.MAX_GESTURE_MS)

    private fun single(t: Track): MacroAction {
        if (!moved(t)) return MacroAction.Tap(t.points.first(), duration(t).coerceAtLeast(minTapMs))
        val pts = simplify(t.points)
        return MacroAction.Swipe(
            from = pts.first(),
            to = pts.last(),
            durationMs = duration(t),
            path = pts.subList(1, pts.size - 1).toList(),
        )
    }

    private fun multi(tracks: List<Track>): MacroAction {
        val strokes = tracks.map { t ->
            val start = (t.startMs - gestureStartMs).coerceIn(0, MacroAction.MAX_GESTURE_MS - minTapMs)
            val dur = duration(t).coerceAtLeast(minTapMs).coerceAtMost(MacroAction.MAX_GESTURE_MS - start)
            Stroke(
                points = if (moved(t)) simplify(t.points) else listOf(t.points.first()),
                startMs = start,
                durationMs = dur,
            )
        }
        return MacroAction.MultiTouch(strokes)
    }

    /** Quita puntos casi repetidos y limita la cantidad, conservando inicio y final. */
    private fun simplify(points: List<Point>): List<Point> {
        val kept = mutableListOf(points.first())
        for (p in points.drop(1)) {
            val last = kept.last()
            if (hypot(p.x - last.x, p.y - last.y) >= MIN_POINT_DISTANCE_PX) kept += p
        }
        if (kept.last() != points.last()) kept += points.last()
        if (kept.size < 2) kept += points.last()
        if (kept.size <= MAX_PATH_POINTS) return kept
        val step = (kept.size - 1).toFloat() / (MAX_PATH_POINTS - 1)
        return List(MAX_PATH_POINTS) { i -> kept[(i * step).toInt().coerceAtMost(kept.lastIndex)] }
            .toMutableList().also { it[it.lastIndex] = kept.last() }
    }

    companion object {
        /** Distancia mínima para considerar que el dedo se movió (≈ 8 dp en un celular típico). */
        const val DEFAULT_TOUCH_SLOP_PX = 24f

        /** Toques más cortos que esto algunas apps los ignoran; se alargan a este mínimo. */
        const val MIN_TAP_MS = 40L

        const val MIN_POINT_DISTANCE_PX = 8f
        const val MAX_PATH_POINTS = 40
    }
}
