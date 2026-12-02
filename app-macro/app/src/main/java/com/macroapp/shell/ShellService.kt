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
        }
    }
}
