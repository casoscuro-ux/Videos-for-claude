package com.macroapp.service

import com.macroapp.engine.MacroConfig
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/** Para qué se abrió el panel flotante. */
sealed interface PanelMode {
    data class Play(val macro: MacroConfig) : PanelMode
    data class Record(val macroId: String, val macroName: String) : PanelMode
}

/** Estado del panel flotante y de la macro. */
sealed interface PanelState {
    data object Hidden : PanelState
    /** Panel visible, esperando que el usuario pulse Iniciar o Grabar. */
    data class Ready(val mode: PanelMode, val note: String? = null) : PanelState
    data class Running(val macro: MacroConfig, val events: Int, val paused: Boolean = false) : PanelState
    /** Con [paused], la capa de grabación se quita y la app de abajo se usa con normalidad. */
    data class Recording(
        val macroId: String,
        val macroName: String,
        val gestures: Int,
        val paused: Boolean = false,
        /** Con Shizuku: los toques llegan a la app al instante y solo se observan. */
        val simultaneous: Boolean = false,
        /** Simultáneo pero aún conectando con Shizuku (los toques todavía no se graban). */
        val connecting: Boolean = false,
    ) : PanelState
    /** Grabación guardada: el panel ofrece Editar, Probar o Grabar más. */
    data class Recorded(val macroId: String, val macroName: String, val gestures: Int) : PanelState
}

/**
 * Puente entre las pantallas de la app y el servicio de accesibilidad (mismo proceso).
 * Las pantallas observan [connected] y [state], y piden abrir/cerrar el panel.
 */
object MacroController {
    private var service: MacroAccessibilityService? = null

    private val _connected = MutableStateFlow(false)
    /** `true` si el usuario activó el servicio de accesibilidad. */
    val connected: StateFlow<Boolean> = _connected.asStateFlow()

    private val _state = MutableStateFlow<PanelState>(PanelState.Hidden)
    val state: StateFlow<PanelState> = _state.asStateFlow()

    internal fun attach(s: MacroAccessibilityService) {
        service = s
        _connected.value = true
    }

    internal fun detach(s: MacroAccessibilityService) {
        if (service === s) {
            service = null
            _connected.value = false
            _state.value = PanelState.Hidden
        }
    }

    internal fun setState(state: PanelState) {
        _state.value = state
    }

    /** Abre el panel para usar [macro]. Devuelve `false` si el servicio no está activo. */
    fun openPlayPanel(macro: MacroConfig): Boolean =
        service?.showPanel(PanelMode.Play(macro)) != null

    /** Abre el panel para grabar gestos dentro de la macro [macroId]. */
    fun openRecordPanel(macroId: String, macroName: String): Boolean =
        service?.showPanel(PanelMode.Record(macroId, macroName)) != null

    fun closePanel() {
        service?.closePanel()
    }
}
