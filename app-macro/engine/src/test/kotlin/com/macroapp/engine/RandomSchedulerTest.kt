package com.macroapp.engine

import kotlin.random.Random
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

class RandomSchedulerTest {

    private val center = Point(500f, 1000f)

    private fun config(
        interval: IntervalConfig = IntervalConfig(1000, 20),
        vararg actions: MacroAction = arrayOf(MacroAction.Tap(center)),
    ) = MacroConfig("prueba", interval, actions.toList())

    @Test
    fun `sin jitter el retraso es exactamente el base`() {
        val s = RandomScheduler(config(IntervalConfig(750, 0)), Random(1))
        repeat(100) { assertEquals(750, s.nextDelayMs()) }
    }

    @Test
    fun `con jitter el retraso queda dentro del rango y lo recorre`() {
        val s = RandomScheduler(config(IntervalConfig(1000, 20)), Random(2))
        val delays = List(10_000) { s.nextDelayMs() }
        assertTrue(delays.all { it in 800..1200 }, "fuera de rango: ${delays.filter { it !in 800..1200 }}")
        assertTrue(delays.min() < 820 && delays.max() > 1180, "no cubre el rango: ${delays.min()}..${delays.max()}")
    }

    @Test
    fun `jitter grande nunca baja del minimo de seguridad`() {
        val s = RandomScheduler(config(IntervalConfig(60, 100)), Random(3))
        repeat(10_000) {
            val d = s.nextDelayMs()
            assertTrue(d in IntervalConfig.MIN_DELAY_MS..120, "retraso $d")
        }
    }

    @Test
    fun `los pesos se respetan`() {
        val a = MacroAction.Tap(Point(1f, 1f), weight = 3)
        val b = MacroAction.Tap(Point(2f, 2f), weight = 1)
        val s = RandomScheduler(config(actions = arrayOf(a, b)), Random(4))
        val n = 20_000
        val countA = (1..n).count { s.pickWeighted() == a }
        val ratio = countA.toDouble() / n
        assertTrue(ratio in 0.73..0.77, "proporción de A = $ratio, se esperaba ~0.75")
    }

    @Test
    fun `una accion con peso cero nunca se elige`() {
        val off = MacroAction.Tap(Point(9f, 9f), weight = 0)
        val on = MacroAction.Tap(center, weight = 1)
        val s = RandomScheduler(config(actions = arrayOf(off, on)), Random(5))
        repeat(5_000) { assertEquals(on, s.pickWeighted()) }
    }

    @Test
    fun `toque en zona cae siempre dentro de la zona`() {
        val area = Area(100f, 200f, 300f, 400f)
        val s = RandomScheduler(config(actions = arrayOf(MacroAction.TapInArea(area))), Random(6))
        repeat(5_000) {
            val tap = s.nextAction() as ResolvedAction.Tap
            assertTrue(tap.point in area, "punto ${tap.point} fuera de $area")
        }
    }

    @Test
    fun `pausa aleatoria queda dentro de su rango`() {
        val s = RandomScheduler(config(actions = arrayOf(MacroAction.Pause(2000, 5000))), Random(7))
        repeat(5_000) {
            val wait = s.nextAction() as ResolvedAction.Wait
            assertTrue(wait.durationMs in 2000..5000, "pausa ${wait.durationMs}")
        }
    }

    @Test
    fun `swipe conserva origen, destino y duracion`() {
        val swipe = MacroAction.Swipe(Point(0f, 0f), Point(0f, 800f), durationMs = 400)
        val s = RandomScheduler(config(actions = arrayOf(swipe)), Random(8))
        assertEquals(ResolvedAction.Swipe(Point(0f, 0f), Point(0f, 800f), 400), s.nextAction())
    }

    @Test
    fun `misma semilla produce la misma secuencia`() {
        val cfg = config(
            IntervalConfig(500, 50),
            MacroAction.TapInArea(Area(0f, 0f, 1080f, 2400f), weight = 2),
            MacroAction.Pause(100, 900),
        )
        val a = RandomScheduler(cfg, Random(42))
        val b = RandomScheduler(cfg, Random(42))
        repeat(200) { assertEquals(a.next(), b.next()) }
    }

    @Test
    fun `configuraciones invalidas se rechazan`() {
        assertFailsWith<IllegalArgumentException> { IntervalConfig(10) }
        assertFailsWith<IllegalArgumentException> { IntervalConfig(1000, 101) }
        assertFailsWith<IllegalArgumentException> { MacroConfig("x", IntervalConfig(1000), emptyList()) }
        assertFailsWith<IllegalArgumentException> {
            MacroConfig("x", IntervalConfig(1000), listOf(MacroAction.Tap(center, weight = 0)))
        }
        assertFailsWith<IllegalArgumentException> {
            MacroConfig("x", IntervalConfig(1000), listOf(MacroAction.Tap(center, weight = -1)))
        }
        assertFailsWith<IllegalArgumentException> { MacroAction.Pause(500, 100) }
        assertFailsWith<IllegalArgumentException> { Area(10f, 0f, 5f, 0f) }
    }
}
