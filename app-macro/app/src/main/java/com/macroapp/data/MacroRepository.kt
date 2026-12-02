package com.macroapp.data

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.macroapp.engine.MacroAction
import com.macroapp.engine.MacroConfig
import com.macroapp.engine.MacroJson
import com.macroapp.engine.PlaybackMode
import com.macroapp.engine.SequenceStep
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map

private val Context.macroStore by preferencesDataStore(name = "macros")

/** Macros guardadas en el celular (DataStore, como JSON). La usan la app y el servicio. */
class MacroRepository private constructor(private val context: Context) {

    private val key = stringPreferencesKey("macros_json")

    val macros: Flow<List<MacroConfig>> = context.macroStore.data.map { MacroJson.decode(it[key]) }

    fun macro(id: String): Flow<MacroConfig?> =
        macros.map { list -> list.find { it.id == id } }.distinctUntilChanged()

    suspend fun upsert(macro: MacroConfig) = edit { list ->
        if (list.any { it.id == macro.id }) list.map { if (it.id == macro.id) macro else it } else list + macro
    }

    suspend fun delete(id: String) = edit { list -> list.filterNot { it.id == id } }

    /**
     * Cambia una macro a partir de su versión guardada más reciente, así dos cambios
     * seguidos no se pisan. Si la transformación es inválida, se ignora.
     */
    suspend fun update(id: String, transform: (MacroConfig) -> MacroConfig) = edit { list ->
        list.map { if (it.id == id) runCatching { transform(it) }.getOrDefault(it) else it }
    }

    /**
     * Agrega lo grabado a la macro: en modo secuencia como pasos (con sus tiempos);
     * en modo aleatorio, cada gesto grabado pasa a ser una acción más.
     */
    suspend fun appendRecording(id: String, steps: List<SequenceStep>) = update(id) { m ->
        when (m.mode) {
            PlaybackMode.SEQUENCE -> m.copy(steps = m.steps + steps)
            PlaybackMode.RANDOM -> m.copy(actions = m.actions + steps.map { it.action }.filterNot { it is MacroAction.Pause })
        }
    }

    private suspend fun edit(block: (List<MacroConfig>) -> List<MacroConfig>) {
        context.macroStore.edit { prefs ->
            val raw = prefs[key]
            val decoded = MacroJson.decodeDetailed(raw)
            // Si algo no se pudo leer, se guarda una copia del texto original antes de
            // sobrescribirlo, para no perder macros por un error de formato.
            if (decoded.lossy && raw != null) prefs[backupKey] = raw
            prefs[key] = MacroJson.encode(block(decoded.macros))
        }
    }

    private val backupKey = stringPreferencesKey("macros_json_backup")

    companion object {
        @Volatile private var instance: MacroRepository? = null

        fun get(context: Context): MacroRepository =
            instance ?: synchronized(this) {
                instance ?: MacroRepository(context.applicationContext).also { instance = it }
            }
    }
}
