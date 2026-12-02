package com.macroapp.engine

import kotlin.math.hypot

/**
 * Convierte los gestos que el usuario hace en pantalla (dedo abajo → dedo arriba)
 * en pasos de una secuencia.
 *
 * - Sin movimiento y corto → toque.
 * - Sin movimiento y largo → pulsación prolongada (toque con duración).
 * - Con movimiento → deslizamiento.
 *
 * El retraso de cada paso es el tiempo entre el final del gesto anterior y el inicio
 * de este (o desde [startedAtMs] para el primero), que es lo que el reproductor espera
 * antes de ejecutarlo.
 */
class GestureRecorder(
    private val startedAtMs: Long,
    private val touchSlopPx: Float = DEFAULT_TOUCH_SLOP_PX,
) {
    private val recorded = mutableListOf<SequenceStep>()
    private var lastEndMs = startedAtMs

    val steps: List<SequenceStep> get() = recorded.toList()

    /** Registra un gesto completo y devuelve la acción reconocida. */
    fun onGesture(downAtMs: Long, down: Point, upAtMs: Long, up: Point): MacroAction {
        require(upAtMs >= downAtMs) { "El gesto termina antes de empezar" }
        val durationMs = (upAtMs - downAtMs).coerceIn(1, MacroAction.MAX_GESTURE_MS)
        val moved = hypot(up.x - down.x, up.y - down.y) > touchSlopPx
        val action = if (moved) {
            MacroAction.Swipe(down, up, durationMs)
        } else {
            MacroAction.Tap(down, durationMs)
        }
        recorded += SequenceStep(delayMs = (downAtMs - lastEndMs).coerceAtLeast(0), action = action)
        lastEndMs = upAtMs
        return action
    }

    companion object {
        /** Distancia mínima para considerar que el dedo se movió (≈ 8 dp en un celular típico). */
        const val DEFAULT_TOUCH_SLOP_PX = 24f
    }
}
