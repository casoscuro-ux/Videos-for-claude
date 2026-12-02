package com.macroapp.shell

import android.os.ParcelFileDescriptor
import kotlin.concurrent.thread
import kotlin.system.exitProcess

/**
 * Corre en un proceso aparte que Shizuku lanza con permisos de depuración ("shell").
 * Con esos permisos `getevent` puede leer la pantalla táctil sin quitarle los toques a nadie.
 */
class ShellService : IShellService.Stub() {

    private val processes = mutableListOf<Process>()
    private val readers = mutableListOf<java.io.Closeable>()

    override fun destroy() {
        stopAll()
        exitProcess(0)
    }

    override fun run(command: Array<String>): ParcelFileDescriptor {
        val process = ProcessBuilder(*command).redirectErrorStream(true).start()
        synchronized(processes) { processes += process }
        val (read, write) = ParcelFileDescriptor.createPipe()
        thread(name = "shell-out", isDaemon = true) {
            try {
                process.inputStream.use { input ->
                    ParcelFileDescriptor.AutoCloseOutputStream(write).use { out ->
                        val buf = ByteArray(8192)
                        while (true) {
                            val n = input.read(buf)
                            if (n < 0) break
                            out.write(buf, 0, n)
                            out.flush()
                        }
                    }
                }
            } catch (_: Exception) {
                // La app cerró el flujo: se termina el comando.
            } finally {
                process.destroy()
                synchronized(processes) { processes -= process }
            }
        }
        return read
    }

    override fun stopAll() {
        synchronized(processes) {
            processes.forEach { it.destroy() }
            processes.clear()
            readers.forEach { runCatching { it.close() } }
            readers.clear()
        }
    }

    override fun readTouch(devicePath: String): ParcelFileDescriptor {
        val (read, write) = ParcelFileDescriptor.createPipe()
        thread(name = "touch-reader", isDaemon = true) {
            val out = ParcelFileDescriptor.AutoCloseOutputStream(write).bufferedWriter()
            val input = try {
                java.io.FileInputStream(devicePath)
            } catch (e: Exception) {
                runCatching { out.write("could not open $devicePath: ${e.message}\n"); out.close() }
                return@thread
            }
            synchronized(processes) { readers += input }
            try {
                readEvents(input, out)
            } catch (_: Exception) {
                // Se cerró la lectura (dejar de grabar) o la app cerró el flujo.
            } finally {
                runCatching { input.close() }
                runCatching { out.close() }
                synchronized(processes) { readers -= input }
            }
        }
        return read
    }

    /**
     * Lee estructuras input_event (24 bytes en procesos de 64 bits, 16 en 32 bits) y las
     * escribe como líneas de getevent. La hora es la del momento de lectura (uptime), el
     * mismo reloj que usa la app.
     */
    private fun readEvents(input: java.io.InputStream, out: java.io.Writer) {
        val size = if (android.os.Process.is64Bit()) 24 else 16
        val buf = ByteArray(size * 64)
        val bb = java.nio.ByteBuffer.wrap(buf).order(java.nio.ByteOrder.LITTLE_ENDIAN)
        var filled = 0
        while (true) {
            val n = input.read(buf, filled, buf.size - filled)
            if (n < 0) return
            filled += n
            val whole = filled / size * size
            var off = 0
            while (off < whole) {
                val type = bb.getShort(off + size - 8).toInt() and 0xffff
                val code = bb.getShort(off + size - 6).toInt() and 0xffff
                val value = bb.getInt(off + size - 4)
                val name = eventName(type, code)
                if (name != null) {
                    val t = android.os.SystemClock.uptimeMillis()
                    out.write("[${t / 1000}.${(t % 1000).toString().padStart(3, '0')}000] $name ${"%08x".format(value)}\n")
                    if (type == EV_SYN) out.flush() // fin del grupo: se envía ya
                }
                off += size
            }
            System.arraycopy(buf, whole, buf, 0, filled - whole)
            filled -= whole
        }
    }

    private fun eventName(type: Int, code: Int): String? = when (type) {
        EV_SYN -> when (code) {
            0 -> "EV_SYN SYN_REPORT"
            3 -> "EV_SYN SYN_DROPPED"
            else -> null
        }
        EV_ABS -> when (code) {
            0x2f -> "EV_ABS ABS_MT_SLOT"
            0x35 -> "EV_ABS ABS_MT_POSITION_X"
            0x36 -> "EV_ABS ABS_MT_POSITION_Y"
            0x39 -> "EV_ABS ABS_MT_TRACKING_ID"
            else -> null
        }
        else -> null
    }

    private companion object {
        const val EV_SYN = 0
        const val EV_ABS = 3
    }
}
