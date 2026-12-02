package com.macroapp.engine

import kotlin.random.Random
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

class SequenceAndRecordingTest {

    private val tapA = MacroAction.Tap(Point(100f, 100f))
    private val swipe = MacroAction.Swipe(Point(540f, 1800f), Point(540f, 600f), 350)

    private fun sequence(jitter: Int = 0, repeat: Int = 0) = MacroConfig(
        name = "grabada",
        mode = PlaybackMode.SEQUENCE,
        interval = IntervalConfig(1000, jitter),
        steps = listOf(SequenceStep(500, tapA), SequenceStep(1200, swipe)),
        repeat = repeat,
    )

    @Test
    fun `la secuencia se reproduce en orden y vuelve a empezar`() {
        val s = Scheduler.create(sequence(), Random(1))
        val got = List(6) { s.next()!! }
        assertEquals(listOf(500L, 1200L, 500L, 1200L, 500L, 1200L), got.map { it.delayMs })
        assertIs<ResolvedAction.Tap>(got[0].action)
        assertEquals(ResolvedAction.Swipe(swipe.from, swipe.to, 350), got[1].action)
    }

    @Test
    fun `repeat limita las vueltas de la secuencia`() {
        val s = Scheduler.create(sequence(repeat = 2), Random(2))
        repeat(4) { assertTrue(s.next() != null) }
        assertNull(s.next())
    }

    @Test
    fun `el jitter se aplica a los retrasos grabados`() {
        val s = Scheduler.create(sequence(jitter = 10), Random(3))
        val delays = List(2_000) { s.next()!!.delayMs }
        val first = delays.filterIndexed { i, _ -> i % 2 == 0 }
        assertTrue(first.all { it in 450..550 }, "rango ${first.min()}..${first.max()}")
        assertTrue(first.distinct().size > 20)
    }

    @Test
    fun `secuencia sin pasos o solo con pausas no es reproducible`() {
        assertTrue(!MacroConfig(name = "x", mode = PlaybackMode.SEQUENCE).isPlayable)
        val onlyPause = MacroConfig(
            name = "x",
            mode = PlaybackMode.SEQUENCE,
            steps = listOf(SequenceStep(100, MacroAction.Pause(1, 2))),
        )
        assertTrue(!onlyPause.isPlayable)
    }

    @Test
    fun `el grabador distingue toque, pulsacion larga y deslizamiento`() {
        val r = GestureRecorder(startedAtMs = 1_000)
        val tap = r.onGesture(1_800, Point(200f, 300f), 1_860, Point(205f, 302f))
        val long = r.onGesture(3_000, Point(400f, 400f), 3_900, Point(401f, 400f))
        val sw = r.onGesture(5_000, Point(540f, 1800f), 5_300, Point(540f, 700f))

        assertEquals(MacroAction.Tap(Point(200f, 300f), 60), tap)
        assertEquals(MacroAction.Tap(Point(400f, 400f), 900), long)
        assertEquals(MacroAction.Swipe(Point(540f, 1800f), Point(540f, 700f), 300), sw)

        // Retraso = tiempo desde el final del gesto anterior (o el inicio de la grabación).
        assertEquals(listOf(800L, 1_140L, 1_100L), r.steps.map { it.delayMs })
    }

    @Test
    fun `una grabacion se puede reproducir directamente`() {
        val r = GestureRecorder(startedAtMs = 0)
        r.onGesture(300, Point(10f, 10f), 350, Point(10f, 10f))
        r.onGesture(900, Point(500f, 1500f), 1200, Point(500f, 500f))
        val cfg = MacroConfig(name = "rec", mode = PlaybackMode.SEQUENCE, steps = r.steps)
        val s = Scheduler.create(cfg, Random(4))
        assertEquals(300, s.next()!!.delayMs)
        assertIs<ResolvedAction.Swipe>(s.next()!!.action)
    }

    @Test
    fun `json ida y vuelta conserva todas las acciones`() {
        val macros = listOf(
            MacroConfig(
                name = "aleatoria",
                interval = IntervalConfig(1500, 30),
                actions = listOf(
                    MacroAction.Tap(Point(1f, 2f), 70, jitterPx = 5f, weight = 3),
                    MacroAction.TapInArea(Area(0f, 0f, 10f, 10f)),
                    MacroAction.Swipe(Point(0f, 0f), Point(0f, 9f), 200, jitterPx = 2f),
                    MacroAction.Pause(100, 200, weight = 0),
                ),
                repeat = 10,
            ),
            sequence(jitter = 5, repeat = 3),
        )
        val text = MacroJson.encode(macros)
        assertTrue("\"type\":\"swipe\"" in text, text)
        assertEquals(macros, MacroJson.decode(text))
    }

    @Test
    fun `json dañado devuelve lista vacia en vez de fallar`() {
        assertEquals(emptyList(), MacroJson.decode(null))
        assertEquals(emptyList(), MacroJson.decode("{no es json"))
        assertEquals(emptyList(), MacroJson.decode("""[{"name":"x","interval":{"baseMs":1}}]"""))
    }
}
