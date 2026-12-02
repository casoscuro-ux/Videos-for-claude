package com.macroapp.engine

import kotlin.math.abs
import kotlin.random.Random
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNull
import kotlin.test.assertTrue

class RandomSchedulerTest {

    private val center = Point(500f, 1000f)

    private fun config(
        interval: IntervalConfig = IntervalConfig(1000, 20),
        vararg actions: MacroAction = arrayOf(MacroAction.Tap(center)),
        repeat: Int = 0,
    ) = MacroConfig(name = "prueba", interval = interval, actions = actions.toList(), repeat = repeat)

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
    fun `toque con jitter en pixeles queda cerca del punto`() {
        val s = RandomScheduler(config(actions = arrayOf(MacroAction.Tap(center, jitterPx = 15f))), Random(9))
        val points = List(5_000) { (s.nextAction() as ResolvedAction.Tap).point }
        assertTrue(points.all { abs(it.x - center.x) <= 15f && abs(it.y - center.y) <= 15f })
        assertTrue(points.distinct().size > 100, "el jitter no varía el punto")
    }

    @Test
    fun `pausa aleatoria queda dentro de su rango`() {
        // Una macro solo de pausas no es reproducible, así que se combina con un toque poco probable.
        val s = RandomScheduler(
            config(actions = arrayOf(MacroAction.Pause(2000, 5000, weight = 1000), MacroAction.Tap(center))),
            Random(7),
        )
        val waits = List(5_000) { s.nextAction() }.filterIsInstance<ResolvedAction.Wait>()
        assertTrue(waits.size > 4_000)
        assertTrue(waits.all { it.durationMs in 2000..5000 })
    }

    @Test
    fun `swipe conserva origen, destino y duracion`() {
        val swipe = MacroAction.Swipe(Point(0f, 0f), Point(0f, 800f), durationMs = 400)
        val s = RandomScheduler(config(actions = arrayOf(swipe)), Random(8))
        assertEquals(ResolvedAction.Swipe(Point(0f, 0f), Point(0f, 800f), 400), s.nextAction())
    }

    @Test
    fun `swipe con jitter mueve inicio y final dentro del margen`() {
        val swipe = MacroAction.Swipe(Point(540f, 1600f), Point(540f, 600f), jitterPx = 30f)
        val s = RandomScheduler(config(actions = arrayOf(swipe)), Random(10))
        repeat(2_000) {
            val r = s.nextAction() as ResolvedAction.Swipe
            assertTrue(abs(r.from.x - 540f) <= 30f && abs(r.from.y - 1600f) <= 30f)
            assertTrue(abs(r.to.x - 540f) <= 30f && abs(r.to.y - 600f) <= 30f)
        }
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
    fun `repeat limita la cantidad de eventos`() {
        val s = Scheduler.create(config(repeat = 3), Random(11))
        repeat(3) { assertTrue(s.next() != null) }
        assertNull(s.next())
    }

    @Test
    fun `configuraciones invalidas se rechazan`() {
        assertFailsWith<IllegalArgumentException> { IntervalConfig(10) }
        assertFailsWith<IllegalArgumentException> { IntervalConfig(1000, 101) }
        assertFailsWith<IllegalArgumentException> { MacroAction.Pause(500, 100) }
        assertFailsWith<IllegalArgumentException> { MacroAction.Tap(center, durationMs = 0) }
        assertFailsWith<IllegalArgumentException> { Area(10f, 0f, 5f, 0f) }
        assertFailsWith<IllegalArgumentException> { config(repeat = -1) }
    }

    @Test
    fun `macros incompletas se pueden guardar pero no reproducir`() {
        val empty = MacroConfig(name = "x")
        assertTrue(empty.problems().isNotEmpty())
        assertFailsWith<IllegalArgumentException> { Scheduler.create(empty) }

        val allOff = config(actions = arrayOf(MacroAction.Tap(center, weight = 0)))
        assertTrue(!allOff.isPlayable)

        val onlyPauses = config(actions = arrayOf(MacroAction.Pause(10, 20)))
        assertTrue(!onlyPauses.isPlayable)

        assertTrue(config().isPlayable)
    }
}
