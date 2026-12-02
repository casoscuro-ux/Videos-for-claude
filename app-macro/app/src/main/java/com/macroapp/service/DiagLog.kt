package com.macroapp.service

import android.os.Build
import android.os.SystemClock

/**
 * Registro corto en memoria de lo que pasa con los gestos (enviados, terminados, cancelados),
 * para poder copiarlo desde la app y diagnosticar fallos sin un computador.
 */
object DiagLog {
    private const val MAX_LINES = 300
    private val lines = ArrayDeque<String>()

    @Synchronized
    fun add(message: String) {
        val t = SystemClock.uptimeMillis()
        lines.addLast("${t / 1000}.${(t % 1000).toString().padStart(3, '0')}  $message")
        while (lines.size > MAX_LINES) lines.removeFirst()
    }

    @Synchronized
    fun dump(versionName: String?): String = buildString {
        appendLine("App Macro v${versionName ?: "?"} · Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT}) · ${Build.MANUFACTURER} ${Build.MODEL}")
        if (lines.isEmpty()) appendLine("(sin eventos todavía)")
        lines.forEach { appendLine(it) }
    }
}
