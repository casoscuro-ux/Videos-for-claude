package com.macroapp.engine

import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.decodeFromJsonElement

/** Conversión de macros a/desde JSON para guardarlas en el celular. */
object MacroJson {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        classDiscriminator = "type"
    }

    /** Resultado de leer el texto guardado: las macros válidas y cuántas no se pudieron leer. */
    data class Decoded(val macros: List<MacroConfig>, val unreadable: Int) {
        /** `true` si el texto tenía algo que no se pudo leer (conviene guardar una copia antes de escribir). */
        val lossy: Boolean get() = unreadable > 0
    }

    fun encode(macros: List<MacroConfig>): String = json.encodeToString(macros)

    /**
     * Lee cada macro por separado: si una está dañada (o es de un formato futuro), solo se
     * pierde esa y no todas. Nunca lanza excepciones.
     */
    fun decodeDetailed(text: String?): Decoded {
        if (text.isNullOrBlank()) return Decoded(emptyList(), 0)
        val array = try {
            json.parseToJsonElement(text) as? JsonArray
        } catch (e: Exception) {
            null
        } ?: return Decoded(emptyList(), 1)
        var bad = 0
        val macros = array.mapNotNull { element ->
            try {
                json.decodeFromJsonElement<MacroConfig>(element)
            } catch (e: Exception) {
                // SerializationException, IllegalArgumentException por validaciones, etc.
                bad++
                null
            }
        }
        return Decoded(macros, bad)
    }

    /** Las macros que se pudieron leer (lista vacía si el texto está vacío o dañado). */
    fun decode(text: String?): List<MacroConfig> = decodeDetailed(text).macros
}
