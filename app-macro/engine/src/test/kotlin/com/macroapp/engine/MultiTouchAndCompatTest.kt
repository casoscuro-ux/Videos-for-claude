package com.macroapp.engine

import kotlin.math.abs
import kotlin.random.Random
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

class MultiTouchAndCompatTest {

    // ------------------------------------------------------------------ grabación

    @Test
    fun `dos dedos se graban como un gesto multitactil`() {
        val r = GestureRecorder(startedAtMs = 0)
        r.pointerDown(0, 1_000, Point(300f, 1500f))
        r.pointerDown(1, 1_020, Point(700f, 1500f))
        for (i in 1..10) {
            r.pointerMove(0, 1_000L + i * 30, Point(300f, 1500f - i * 80f))
            r.pointerMove(1, 1_020L + i * 30, Point(700f, 1500f - i * 80f))
        }
        assertNull(r.pointerUp(1, 1_330, Point(700f, 700f)), "aún queda un dedo: no debe cerrar el gesto")
        val action = r.pointerUp(0, 1_320, Point(300f, 700f))

        val multi = assertIs<MacroAction.MultiTouch>(action)
        assertEquals(2, multi.strokes.size)
        assertEquals(listOf(0L, 20L), multi.strokes.map { it.startMs })
        assertEquals(listOf(320L, 310L), multi.strokes.map { it.durationMs })
        assertEquals(Point(300f, 1500f), multi.strokes[0].points.first())
        assertEquals(Point(300f, 700f), multi.strokes[0].points.last())
        assertEquals(Point(700f, 700f), multi.strokes[1].points.last())
        assertEquals(1, r.steps.size)
        assertEquals(1_000L, r.steps[0].delayMs)
    }

    @Test
    fun `un dedo que queda quieto en un gesto multitactil se mantiene presionado`() {
        val r = GestureRecorder(startedAtMs = 0)
        r.pointerDown(0, 0, Point(500f, 500f))
        r.pointerDown(1, 10, Point(800f, 800f))
        r.pointerMove(1, 200, Point(800f, 400f))
        r.pointerUp(1, 300, Point(800f, 300f))
        val multi = assertIs<MacroAction.MultiTouch>(r.pointerUp(0, 400, Point(502f, 501f)))
        assertEquals(listOf(Point(500f, 500f)), multi.strokes[0].points)
        assertTrue(multi.strokes[1].points.size >= 2)
    }

    @Test
    fun `un deslizamiento curvo conserva su recorrido`() {
        val r = GestureRecorder(startedAtMs = 0)
        r.pointerDown(0, 0, Point(100f, 1000f))
        // Arco: baja en diagonal y luego gira.
        val arc = (1..20).map { i -> Point(100f + i * 20f, 1000f - i * i * 2f) }
        arc.forEachIndexed { i, p -> r.pointerMove(0, (i + 1) * 15L, p) }
        val swipe = assertIs<MacroAction.Swipe>(r.pointerUp(0, 320, arc.last()))
        assertEquals(Point(100f, 1000f), swipe.from)
        assertEquals(arc.last(), swipe.to)
        assertTrue(swipe.path.isNotEmpty(), "debe guardar puntos intermedios")
        assertTrue(swipe.points.size <= GestureRecorder.MAX_PATH_POINTS)
    }

    @Test
    fun `los toques muy cortos se alargan al minimo`() {
        val r = GestureRecorder(startedAtMs = 0)
        val tap = assertIs<MacroAction.Tap>(r.onGesture(100, Point(10f, 10f), 105, Point(10f, 10f)))
        assertEquals(GestureRecorder.MIN_TAP_MS, tap.durationMs)
    }

    @Test
    fun `cancelar descarta el gesto en curso`() {
        val r = GestureRecorder(startedAtMs = 0)
        r.pointerDown(0, 0, Point(1f, 1f))
        r.pointerDown(1, 5, Point(9f, 9f))
        r.cancel()
        assertTrue(!r.inGesture)
        r.onGesture(100, Point(5f, 5f), 150, Point(5f, 5f))
        assertEquals(1, r.steps.size)
        assertIs<MacroAction.Tap>(r.steps[0].action)
    }

    @Test
    fun `los dedos de mas se ignoran`() {
        val r = GestureRecorder(startedAtMs = 0, maxStrokes = 2)
        r.pointerDown(0, 0, Point(1f, 1f))
        r.pointerDown(1, 0, Point(50f, 1f))
        r.pointerDown(2, 0, Point(99f, 1f))
        r.pointerUp(2, 100, Point(99f, 1f))
        r.pointerUp(1, 100, Point(50f, 1f))
        val multi = assertIs<MacroAction.MultiTouch>(r.pointerUp(0, 100, Point(1f, 1f)))
        assertEquals(2, multi.strokes.size)
    }

    // ------------------------------------------------------------------ reproducción

    @Test
    fun `la variacion mueve todo el gesto multitactil junto`() {
        val multi = MacroAction.MultiTouch(
            listOf(
                Stroke(listOf(Point(300f, 1500f), Point(300f, 700f)), 0, 300),
                Stroke(listOf(Point(700f, 1500f), Point(700f, 700f)), 0, 300),
            ),
        )
        val cfg = MacroConfig(name = "x", actions = listOf(multi), positionJitterPx = 25f)
        val s = Scheduler.create(cfg, Random(5))
        val offsets = mutableSetOf<Pair<Float, Float>>()
        repeat(2_000) {
            val m = assertIs<ResolvedAction.Multi>(s.next()!!.action)
            val a = m.strokes[0].points
            val b = m.strokes[1].points
            // La forma se conserva: la distancia entre los dedos no cambia.
            assertTrue(abs((b[0].x - a[0].x) - 400f) < 0.01f && abs(b[0].y - a[0].y) < 0.01f)
            assertTrue(abs(a[0].x - 300f) <= 25f && abs(a[0].y - 1500f) <= 25f)
            offsets += (a[0].x to a[0].y)
        }
        assertTrue(offsets.size > 100, "el gesto no varía")
    }

    @Test
    fun `un deslizamiento con recorrido mantiene todos sus puntos dentro del margen`() {
        val swipe = MacroAction.Swipe(
            Point(100f, 1000f), Point(500f, 200f), 400,
            path = listOf(Point(200f, 800f), Point(350f, 500f)),
        )
        val cfg = MacroConfig(name = "x", actions = listOf(swipe), positionJitterPx = 10f)
        val s = Scheduler.create(cfg, Random(6))
        repeat(2_000) {
            val r = assertIs<ResolvedAction.Swipe>(s.next()!!.action)
            assertEquals(4, r.points.size)
            r.points.zip(swipe.points).forEach { (got, base) ->
                assertTrue(abs(got.x - base.x) <= 10f && abs(got.y - base.y) <= 10f, "$got lejos de $base")
            }
        }
    }

    @Test
    fun `gesto multitactil invalido se rechaza`() {
        val s = Stroke(listOf(Point(0f, 0f)), 0, 100)
        assertFailsWith<IllegalArgumentException> { MacroAction.MultiTouch(emptyList()) }
        assertFailsWith<IllegalArgumentException> { MacroAction.MultiTouch(List(11) { s }) }
        assertFailsWith<IllegalArgumentException> {
            MacroAction.MultiTouch(listOf(Stroke(listOf(Point(0f, 0f)), 59_000, 2_000)))
        }
        assertFailsWith<IllegalArgumentException> { Stroke(emptyList(), 0, 100) }
    }

    // ------------------------------------------------------------------ compatibilidad de datos

    /** Formato que guardó la versión 0.1 (sin variación de posición ni recorridos). */
    private val v1Json = """
        [{"id":"a1","name":"Monedas","mode":"RANDOM","interval":{"baseMs":1000,"jitterPercent":20},
          "actions":[
            {"type":"tap","point":{"x":540.0,"y":1650.0},"durationMs":50,"jitterPx":0.0,"weight":3},
            {"type":"tapInArea","area":{"left":0.0,"top":0.0,"right":10.0,"bottom":10.0},"durationMs":50,"weight":1},
            {"type":"swipe","from":{"x":540.0,"y":1800.0},"to":{"x":540.0,"y":600.0},"durationMs":300,"jitterPx":20.0,"weight":1},
            {"type":"pause","minMs":1000,"maxMs":3000,"weight":1}],
          "steps":[],"repeat":0},
         {"id":"b2","name":"Grabada","mode":"SEQUENCE","interval":{"baseMs":1000,"jitterPercent":0},
          "actions":[],
          "steps":[{"delayMs":800,"action":{"type":"tap","point":{"x":1.0,"y":2.0},"durationMs":60,"jitterPx":0.0,"weight":1}},
                   {"delayMs":1100,"action":{"type":"swipe","from":{"x":5.0,"y":900.0},"to":{"x":5.0,"y":100.0},"durationMs":300,"jitterPx":0.0,"weight":1}}],
          "repeat":3}]
    """.trimIndent()

    @Test
    fun `las macros guardadas con la version anterior se siguen leyendo`() {
        val decoded = MacroJson.decodeDetailed(v1Json)
        assertEquals(0, decoded.unreadable)
        val (random, seq) = decoded.macros
        assertEquals("Monedas", random.name)
        assertEquals(4, random.actions.size)
        assertEquals(0f, random.positionJitterPx)
        assertEquals(emptyList(), (random.actions[2] as MacroAction.Swipe).path)
        assertEquals(PlaybackMode.SEQUENCE, seq.mode)
        assertEquals(listOf(800L, 1100L), seq.steps.map { it.delayMs })
        assertEquals(3, seq.repeat)
        // Y al volver a guardarlas no se pierde nada.
        assertEquals(decoded.macros, MacroJson.decode(MacroJson.encode(decoded.macros)))
    }

    @Test
    fun `una macro dañada no borra las demas`() {
        val broken = v1Json.replaceFirst("\"baseMs\":1000,\"jitterPercent\":20", "\"baseMs\":1,\"jitterPercent\":20")
        val decoded = MacroJson.decodeDetailed(broken)
        assertEquals(1, decoded.unreadable)
        assertTrue(decoded.lossy)
        assertEquals(listOf("Grabada"), decoded.macros.map { it.name })
    }

    @Test
    fun `texto que no es una lista se marca como ilegible`() {
        assertTrue(MacroJson.decodeDetailed("{no es json").lossy)
        assertTrue(!MacroJson.decodeDetailed("").lossy)
        assertTrue(!MacroJson.decodeDetailed(null).lossy)
    }

    @Test
    fun `json ida y vuelta conserva gestos multitactiles y recorridos`() {
        val macro = MacroConfig(
            name = "multi",
            mode = PlaybackMode.SEQUENCE,
            positionJitterPx = 6f,
            steps = listOf(
                SequenceStep(
                    300,
                    MacroAction.MultiTouch(
                        listOf(
                            Stroke(listOf(Point(1f, 2f), Point(3f, 4f)), 0, 200),
                            Stroke(listOf(Point(9f, 9f)), 15, 180),
                        ),
                        jitterPx = 2f,
                    ),
                ),
                SequenceStep(100, MacroAction.Swipe(Point(0f, 0f), Point(5f, 5f), 250, path = listOf(Point(2f, 3f)))),
            ),
        )
        val text = MacroJson.encode(listOf(macro))
        assertTrue("\"type\":\"multi\"" in text, text)
        assertEquals(listOf(macro), MacroJson.decode(text))
    }

    @Test
    fun pausedTimeIsNotCountedAsWait() {
        val rec = GestureRecorder(startedAtMs = 0)
        rec.onGesture(1_000, Point(10f, 10f), 1_100, Point(10f, 10f))
        rec.pause(2_000)
        rec.pointerDown(0, 5_000, Point(50f, 50f)) // en pausa: no se graba
        assertNull(rec.pointerUp(0, 5_100, Point(50f, 50f)))
        rec.resume(30_000)
        rec.onGesture(30_500, Point(20f, 20f), 30_600, Point(20f, 20f))
        assertEquals(2, rec.steps.size)
        // 900 ms antes de pausar + 500 ms después de reanudar
        assertEquals(1_400L, rec.steps[1].delayMs)
    }
}
