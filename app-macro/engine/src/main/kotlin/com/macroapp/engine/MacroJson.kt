package com.macroapp.engine

import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

/** Conversión de macros a/desde JSON para guardarlas en el celular. */
object MacroJson {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        classDiscriminator = "type"
    }

    fun encode(macros: List<MacroConfig>): String = json.encodeToString(macros)

    /** Devuelve una lista vacía si el texto está vacío o dañado, en vez de cerrar la app. */
    fun decode(text: String?): List<MacroConfig> {
        if (text.isNullOrBlank()) return emptyList()
        return try {
            json.decodeFromString<List<MacroConfig>>(text)
        } catch (e: Exception) {
            // SerializationException, IllegalArgumentException por validaciones, etc.
            emptyList()
        }
    }
}
