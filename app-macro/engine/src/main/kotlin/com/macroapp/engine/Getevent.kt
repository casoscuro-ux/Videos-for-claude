package com.macroapp.engine

/** Rango de un eje de la pantalla táctil, tal como lo informa el kernel. */
data class TouchAxis(val min: Int, val max: Int) {
    /** Posición de [raw] entre 0 y 1. */
    fun normalize(raw: Int): Float =
        if (max <= min) 0f else ((raw - min).toFloat() / (max - min)).coerceIn(0f, 1f)
}

/** Pantalla táctil encontrada con `getevent -pl`. */
data class TouchDevice(val path: String, val name: String, val x: TouchAxis, val y: TouchAxis)

/** Lo que pasa con cada dedo, leído directo de la pantalla táctil. */
sealed interface RawTouch {
    data class Down(val id: Int, val timeMs: Long, val x: Int, val y: Int) : RawTouch
    data class Move(val id: Int, val timeMs: Long, val x: Int, val y: Int) : RawTouch
    data class Up(val id: Int, val timeMs: Long) : RawTouch
    /** El kernel perdió eventos: hay que descartar el gesto en curso. */
    data object Cancel : RawTouch
}

/**
 * Lectura de la salida de `getevent` (herramienta de Android que muestra los eventos crudos
 * de entrada). Con Shizuku, la app la ejecuta con permisos de depuración y así ve los toques
 * sin interceptarlos: llegan a la app de abajo al instante y además se graban.
 */
object Getevent {

    private val AXIS = Regex("""(ABS_MT_POSITION_[XY])\s*:\s*value\s+-?\d+,\s*min\s+(-?\d+),\s*max\s+(-?\d+)""")
    private val NAME = Regex("""name:\s*"([^"]*)"""")

    /**
     * Busca en `getevent -pl` el dispositivo multitáctil (prefiere los de pantalla, INPUT_PROP_DIRECT).
     * Devuelve `null` si no hay ninguno con protocolo de ranuras (tipo B).
     */
    fun findTouchDevice(output: String): TouchDevice? {
        val candidates = output.split("add device").drop(1).mapNotNull { block ->
            val path = block.substringAfter(":").lineSequence().first().trim()
            val axes = AXIS.findAll(block).associate { m ->
                m.groupValues[1] to TouchAxis(m.groupValues[2].toInt(), m.groupValues[3].toInt())
            }
            // Solo el protocolo moderno (tipo B, con ranuras por dedo); el tipo A no se puede leer bien.
            if ("ABS_MT_SLOT" !in block && "ABS_MT_TRACKING_ID" !in block) return@mapNotNull null
            val x = axes["ABS_MT_POSITION_X"] ?: return@mapNotNull null
            val y = axes["ABS_MT_POSITION_Y"] ?: return@mapNotNull null
            val name = NAME.find(block)?.groupValues?.get(1).orEmpty()
            Triple(TouchDevice(path, name, x, y), "INPUT_PROP_DIRECT" in block, path)
        }
        return (candidates.firstOrNull { it.second } ?: candidates.firstOrNull())?.first
    }

    /**
     * Pasa un punto de la pantalla táctil (orientación natural del celular) a píxeles de la
     * pantalla según su rotación actual (0, 1, 2, 3 = 0°, 90°, 180°, 270°).
     * [naturalWidth] y [naturalHeight] son el ancho y alto de la pantalla en vertical.
     */
    fun toScreen(
        device: TouchDevice,
        rawX: Int,
        rawY: Int,
        naturalWidth: Int,
        naturalHeight: Int,
        rotation: Int,
    ): Point {
        val nx = device.x.normalize(rawX)
        val ny = device.y.normalize(rawY)
        val w = naturalWidth.toFloat()
        val h = naturalHeight.toFloat()
        return when (rotation and 3) {
            1 -> Point(ny * h, (1 - nx) * w)
            2 -> Point((1 - nx) * w, (1 - ny) * h)
            3 -> Point((1 - ny) * h, nx * w)
            else -> Point(nx * w, ny * h)
        }
    }
}

/**
 * Convierte las líneas de `getevent -lt <dispositivo>` (protocolo multitáctil "tipo B",
 * con ranuras por dedo) en [RawTouch]. Los cambios se aplican al llegar SYN_REPORT.
 */
class GeteventParser {
    private class Slot {
        var x = 0
        var y = 0
        var active = false
        var pendingDown = false
        var pendingUp = false
        var moved = false
    }

    private val slots = HashMap<Int, Slot>()
    private var current = 0

    private fun slot(i: Int) = slots.getOrPut(i) { Slot() }

    /** Procesa una línea; devuelve los eventos completos (normalmente al llegar SYN_REPORT). */
    fun feed(line: String): List<RawTouch> {
        val time = line.substringAfter('[', "").substringBefore(']', "").trim()
        val parts = line.substringAfter(']').trim().split(Regex("\\s+"))
        if (time.isEmpty() || parts.size < 3) return emptyList()
        val (type, code, rawValue) = parts.takeLast(3)
        val timeMs = parseTime(time) ?: return emptyList()
        val value = rawValue.toLongOrNull(16)?.toInt() ?: rawValue.toIntOrNull() ?: return emptyList()

        when (type) {
            "EV_ABS" -> when (code) {
                "ABS_MT_SLOT" -> current = value
                "ABS_MT_TRACKING_ID" -> slot(current).apply {
                    if (value == -1) {
                        if (active) pendingUp = true
                    } else {
                        pendingDown = true
                        pendingUp = false
                    }
                }
                "ABS_MT_POSITION_X" -> slot(current).apply { x = value; moved = true }
                "ABS_MT_POSITION_Y" -> slot(current).apply { y = value; moved = true }
            }
            "EV_SYN" -> when (code) {
                "SYN_REPORT" -> return commit(timeMs)
                "SYN_DROPPED" -> {
                    slots.values.forEach { it.active = false; it.pendingDown = false; it.pendingUp = false; it.moved = false }
                    return listOf(RawTouch.Cancel)
                }
            }
        }
        return emptyList()
    }

    private fun commit(timeMs: Long): List<RawTouch> {
        val out = mutableListOf<RawTouch>()
        for ((id, s) in slots.entries.sortedBy { it.key }) {
            when {
                s.pendingDown -> {
                    if (s.active) out += RawTouch.Up(id, timeMs) // nuevo dedo en la misma ranura
                    out += RawTouch.Down(id, timeMs, s.x, s.y)
                    s.active = true
                }
                s.pendingUp -> {
                    if (s.moved) out += RawTouch.Move(id, timeMs, s.x, s.y)
                    out += RawTouch.Up(id, timeMs)
                    s.active = false
                }
                s.moved && s.active -> out += RawTouch.Move(id, timeMs, s.x, s.y)
            }
            s.pendingDown = false
            s.pendingUp = false
            s.moved = false
        }
        return out
    }

    /** "12345.678901" (segundos desde el arranque) → milisegundos. */
    private fun parseTime(t: String): Long? {
        val sec = t.substringBefore('.').toLongOrNull() ?: return null
        val frac = t.substringAfter('.', "0").padEnd(6, '0').take(6).toLongOrNull() ?: return null
        return sec * 1000 + frac / 1000
    }
}
