package com.macroapp

import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import com.macroapp.data.MacroRepository
import com.macroapp.engine.MacroConfig
import com.macroapp.service.MacroController
import com.macroapp.ui.MacroEditorScreen
import com.macroapp.ui.MacroListScreen
import com.macroapp.ui.MacroTheme

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val repo = MacroRepository.get(this)
        setContent {
            MacroTheme {
                App(repo)
            }
        }
    }

    @Composable
    private fun App(repo: MacroRepository) {
        var editingId by rememberSaveable { mutableStateOf<String?>(null) }
        val id = editingId
        if (id == null) {
            MacroListScreen(
                repo = repo,
                onEdit = { editingId = it },
                onUse = ::useMacro,
            )
        } else {
            BackHandler { editingId = null }
            MacroEditorScreen(
                macroId = id,
                repo = repo,
                onBack = { editingId = null },
                onUse = ::useMacro,
                onRecord = ::recordInto,
            )
        }
    }

    /** Abre el panel flotante y manda la app al fondo para que el usuario vaya a la app destino. */
    private fun useMacro(macro: MacroConfig) {
        if (MacroController.openPlayPanel(macro)) {
            toast("Abre la app donde quieres usarla y pulsa ▶ en el panel flotante")
            moveTaskToBack(true)
        } else {
            toast("Primero activa el servicio de accesibilidad")
        }
    }

    private fun recordInto(macro: MacroConfig) {
        if (MacroController.openRecordPanel(macro.id, macro.name)) {
            toast("Abre la app donde quieres grabar y pulsa ● en el panel flotante")
            moveTaskToBack(true)
        } else {
            toast("Primero activa el servicio de accesibilidad")
        }
    }

    private fun toast(text: String) = Toast.makeText(this, text, Toast.LENGTH_LONG).show()
}
