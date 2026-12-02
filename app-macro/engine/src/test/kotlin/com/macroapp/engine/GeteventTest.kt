package com.macroapp.engine

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

class GeteventTest {

    private val listing = """
add device 1: /dev/input/event4
  name:     "gpio-keys"
  events:
    KEY (0001): KEY_VOLUMEDOWN        KEY_VOLUMEUP
  input props:
    <none>
add device 2: /dev/input/event2
  name:     "fts_ts"
  events:
    KEY (0001): BTN_TOUCH
    ABS (0003): ABS_MT_SLOT           : value 0, min 0, max 9, fuzz 0, flat 0, resolution 0
                ABS_MT_TOUCH_MAJOR    : value 0, min 0, max 255, fuzz 0, flat 0, resolution 0
                ABS_MT_POSITION_X     : value 0, min 0, max 10799, fuzz 0, flat 0, resolution 0
                ABS_MT_POSITION_Y     : value 0, min 0, max 23999, fuzz 0, flat 0, resolution 0
                ABS_MT_TRACKING_ID    : value 0, min 0, max 65535, fuzz 0, flat 0, resolution 0
  input props:
    INPUT_PROP_DIRECT
""".trimIndent()

    @Test
    fun findsTheTouchscreenAndItsRanges() {
        val d = Getevent.findTouchDevice(listing)!!
        assertEquals("/dev/input/event2", d.path)
        assertEquals("fts_ts", d.name)
        assertEquals(TouchAxis(0, 10799), d.x)
        assertEquals(TouchAxis(0, 23999), d.y)
    }

    @Test
    fun noTouchscreenGivesNull() {
        assertNull(Getevent.findTouchDevice(listing.substringBefore("add device 2")))
    }

    @Test
    fun oldTypeAProtocolIsNotUsed() {
        val typeA = """
add device 1: /dev/input/event1
  name:     "old_ts"
  events:
    ABS (0003): ABS_MT_TOUCH_MAJOR    : value 0, min 0, max 255, fuzz 0, flat 0, resolution 0
                ABS_MT_POSITION_X     : value 0, min 0, max 479, fuzz 0, flat 0, resolution 0
                ABS_MT_POSITION_Y     : value 0, min 0, max 799, fuzz 0, flat 0, resolution 0
  input props:
    INPUT_PROP_DIRECT
""".trimIndent()
        assertNull(Getevent.findTouchDevice(typeA))
    }

    private fun lines(vararg l: String) = l.toList()

    @Test
    fun oneFingerSwipe() {
        val p = GeteventParser()
        val events = lines(
            "[   100.000000] EV_ABS       ABS_MT_TRACKING_ID   0000002e",
            "[   100.000000] EV_ABS       ABS_MT_POSITION_X    000001f4",
            "[   100.000000] EV_ABS       ABS_MT_POSITION_Y    000003e8",
            "[   100.000000] EV_KEY       BTN_TOUCH            DOWN",
            "[   100.000000] EV_SYN       SYN_REPORT           00000000",
            "[   100.016000] EV_ABS       ABS_MT_POSITION_Y    00000384",
            "[   100.016000] EV_SYN       SYN_REPORT           00000000",
            "[   100.032500] EV_ABS       ABS_MT_TRACKING_ID   ffffffff",
            "[   100.032500] EV_KEY       BTN_TOUCH            UP",
            "[   100.032500] EV_SYN       SYN_REPORT           00000000",
        ).flatMap(p::feed)
        assertEquals(
            listOf(
                RawTouch.Down(0, 100_000, 500, 1000),
                RawTouch.Move(0, 100_016, 500, 900),
                RawTouch.Up(0, 100_032),
            ),
            events,
        )
    }

    @Test
    fun twoFingersUseSlots() {
        val p = GeteventParser()
        val events = lines(
            "[ 5.000000] EV_ABS ABS_MT_SLOT 00000000",
            "[ 5.000000] EV_ABS ABS_MT_TRACKING_ID 00000001",
            "[ 5.000000] EV_ABS ABS_MT_POSITION_X 00000064",
            "[ 5.000000] EV_ABS ABS_MT_POSITION_Y 00000064",
            "[ 5.000000] EV_ABS ABS_MT_SLOT 00000001",
            "[ 5.000000] EV_ABS ABS_MT_TRACKING_ID 00000002",
            "[ 5.000000] EV_ABS ABS_MT_POSITION_X 000000c8",
            "[ 5.000000] EV_ABS ABS_MT_POSITION_Y 000000c8",
            "[ 5.000000] EV_SYN SYN_REPORT 00000000",
            "[ 5.020000] EV_ABS ABS_MT_SLOT 00000000",
            "[ 5.020000] EV_ABS ABS_MT_TRACKING_ID ffffffff",
            "[ 5.020000] EV_SYN SYN_REPORT 00000000",
            "[ 5.040000] EV_ABS ABS_MT_SLOT 00000001",
            "[ 5.040000] EV_ABS ABS_MT_TRACKING_ID ffffffff",
            "[ 5.040000] EV_SYN SYN_REPORT 00000000",
        ).flatMap(p::feed)
        assertEquals(
            listOf(
                RawTouch.Down(0, 5000, 100, 100),
                RawTouch.Down(1, 5000, 200, 200),
                RawTouch.Up(0, 5020),
                RawTouch.Up(1, 5040),
            ),
            events,
        )
    }

    @Test
    fun newContactKeepsLastPositionWhenKernelOmitsIt() {
        val p = GeteventParser()
        val first = lines(
            "[ 1.000000] EV_ABS ABS_MT_TRACKING_ID 00000001",
            "[ 1.000000] EV_ABS ABS_MT_POSITION_X 0000000a",
            "[ 1.000000] EV_ABS ABS_MT_POSITION_Y 00000014",
            "[ 1.000000] EV_SYN SYN_REPORT 00000000",
            "[ 1.050000] EV_ABS ABS_MT_TRACKING_ID ffffffff",
            "[ 1.050000] EV_SYN SYN_REPORT 00000000",
            // mismo lugar: el kernel no repite las coordenadas
            "[ 2.000000] EV_ABS ABS_MT_TRACKING_ID 00000002",
            "[ 2.000000] EV_SYN SYN_REPORT 00000000",
        ).flatMap(p::feed)
        assertEquals(RawTouch.Down(0, 2000, 10, 20), first.last())
    }

    @Test
    fun droppedEventsCancel() {
        val p = GeteventParser()
        p.feed("[ 1.0] EV_ABS ABS_MT_TRACKING_ID 00000001")
        p.feed("[ 1.0] EV_SYN SYN_REPORT 00000000")
        assertIs<RawTouch.Cancel>(p.feed("[ 1.1] EV_SYN SYN_DROPPED 00000000").single())
    }

    @Test
    fun ignoresNoise() {
        val p = GeteventParser()
        assertTrue(p.feed("").isEmpty())
        assertTrue(p.feed("could not get driver version for /dev/input/mice").isEmpty())
    }

    @Test
    fun mapsToScreenForEachRotation() {
        val d = TouchDevice("x", "t", TouchAxis(0, 1000), TouchAxis(0, 2000))
        // Punto natural: 10 % desde la izquierda, 25 % desde arriba. Pantalla natural 1080 x 2400.
        val raw = 100 to 500
        fun check(rot: Int, x: Float, y: Float) {
            val p = Getevent.toScreen(d, raw.first, raw.second, 1080, 2400, rot)
            assertEquals(x, p.x, 0.01f, "x con rotación $rot")
            assertEquals(y, p.y, 0.01f, "y con rotación $rot")
        }
        check(0, 108f, 600f)
        check(1, 600f, 972f) // horizontal: ancho 2400, alto 1080
        check(2, 972f, 1800f)
        check(3, 1800f, 108f)
    }
}
