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
 * Lee la pantalla táctil con `getevent` a través de Shizuku. Los toques siguen llegando a
 * las apps con normalidad: esto solo los observa.
 */
object TouchStream {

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
    suspend fun read(device: TouchDevice, onEvents: (List<RawTouch>) -> Unit): String =
        withContext(Dispatchers.IO) {
            val out = ShizukuBridge.run("getevent", "-lt", device.path)
            val stream = ParcelFileDescriptor.AutoCloseInputStream(out)
            val parser = GeteventParser()
            val reader = stream.bufferedReader()
            try {
                while (true) {
                    currentCoroutineContext().ensureActive()
                    val line = reader.readLine() ?: break
                    // Si getevent no puede abrir la pantalla táctil lo dice en texto.
                    if (line.startsWith("could not open")) return@withContext line
                    val events = parser.feed(line)
                    if (events.isNotEmpty()) onEvents(events)
                }
                "getevent terminó"
            } finally {
                runCatching { stream.close() }
            }
        }
}
