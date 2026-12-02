package com.macroapp.shell

import android.os.ParcelFileDescriptor
import com.macroapp.engine.Getevent
import com.macroapp.engine.GeteventParser
import com.macroapp.engine.RawTouch
import com.macroapp.engine.TouchDevice
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext

/**
 * Lee la pantalla táctil a través de Shizuku (permisos de depuración). Los toques siguen llegando a
 * las apps con normalidad: esto solo los observa.
 */
object TouchStream {

    /** Contadores para el registro de diagnóstico. */
    class Stats {
        @Volatile var lines = 0
        @Volatile var events = 0
        @Volatile var firstEventMs: Long? = null
        override fun toString() = "$lines líneas, $events eventos, primer evento a ${firstEventMs ?: "-"} ms"
    }

    private fun timeOf(e: RawTouch): Long? = when (e) {
        is RawTouch.Down -> e.timeMs
        is RawTouch.Move -> e.timeMs
        is RawTouch.Up -> e.timeMs
        RawTouch.Cancel -> null
    }

    /** Busca la pantalla táctil y sus rangos. */
    suspend fun findDevice(): TouchDevice? = withContext(Dispatchers.IO) {
        val out = ShizukuBridge.run("getevent", "-pl")
        val text = ParcelFileDescriptor.AutoCloseInputStream(out).bufferedReader().use { it.readText() }
        Getevent.findTouchDevice(text)
    }

    /**
     * Lee los toques de [device] hasta que se cancele la corrutina. [onEvents] se llama con
     * cada grupo de eventos (en el hilo de lectura). Devuelve el motivo si termina solo.
     */
    suspend fun read(device: TouchDevice, stats: Stats, onEvents: (List<RawTouch>) -> Unit): String =
        withContext(Dispatchers.IO) {
            val out = ShizukuBridge.readTouch(device.path)
            val stream = ParcelFileDescriptor.AutoCloseInputStream(out)
            val parser = GeteventParser()
            val reader = stream.bufferedReader()
            try {
                while (true) {
                    currentCoroutineContext().ensureActive()
                    val line = reader.readLine() ?: break
                    // Si no se puede abrir la pantalla táctil, el servicio lo dice en texto.
                    if (line.startsWith("could not open")) return@withContext line
                    stats.lines++
                    val events = parser.feed(line)
                    if (events.isNotEmpty()) {
                        if (stats.events == 0) stats.firstEventMs = events.firstNotNullOfOrNull(::timeOf)
                        stats.events += events.size
                        onEvents(events)
                    }
                }
                "la lectura terminó"
            } finally {
                runCatching { stream.close() }
            }
        }
}
