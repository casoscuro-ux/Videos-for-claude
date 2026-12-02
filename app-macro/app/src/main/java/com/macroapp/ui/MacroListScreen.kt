package com.macroapp.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.macroapp.data.MacroRepository
import com.macroapp.engine.MacroConfig
import com.macroapp.engine.PlaybackMode
import com.macroapp.service.MacroController
import com.macroapp.service.PanelMode
import com.macroapp.service.PanelState
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MacroListScreen(
    repo: MacroRepository,
    onEdit: (String) -> Unit,
    onUse: (MacroConfig) -> Unit,
) {
    val macros by repo.macros.collectAsStateWithLifecycle(initialValue = emptyList())
    val connected by MacroController.connected.collectAsStateWithLifecycle()
    val panel by MacroController.state.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    var toDelete by remember { mutableStateOf<MacroConfig?>(null) }

    Scaffold(
        topBar = { TopAppBar(title = { Text("App Macro") }) },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = {
                    val m = MacroConfig(name = "Macro ${macros.size + 1}")
                    scope.launch {
                        repo.upsert(m)
                        onEdit(m.id)
                    }
                },
                icon = { Icon(Icons.Default.Add, contentDescription = null) },
                text = { Text("Nueva macro") },
            )
        },
    ) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(
                start = 16.dp,
                end = 16.dp,
                top = padding.calculateTopPadding() + 8.dp,
                bottom = padding.calculateBottomPadding() + 96.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (!connected) item { AccessibilityCard() }
            item { NotificationPermissionCard() }
            if (panel != PanelState.Hidden) item { PanelActiveCard(panel) }
            if (macros.isEmpty()) {
                item {
                    Text(
                        "Todavía no tienes macros. Crea una con \"Nueva macro\": puedes grabar tus " +
                            "toques o armar acciones aleatorias.",
                        style = MaterialTheme.typography.bodyLarge,
                        modifier = Modifier.padding(vertical = 24.dp),
                    )
                }
            }
            items(macros, key = { it.id }) { m ->
                MacroCard(
                    macro = m,
                    canUse = connected,
                    onUse = { onUse(m) },
                    onEdit = { onEdit(m.id) },
                    onDelete = { toDelete = m },
                )
            }
        }
    }

    toDelete?.let { m ->
        AlertDialog(
            onDismissRequest = { toDelete = null },
            title = { Text("¿Eliminar \"${m.name}\"?") },
            text = { Text("No se puede deshacer.") },
            confirmButton = {
                TextButton(onClick = {
                    scope.launch { repo.delete(m.id) }
                    toDelete = null
                }) { Text("Eliminar") }
            },
            dismissButton = { TextButton(onClick = { toDelete = null }) { Text("Cancelar") } },
        )
    }
}

@Composable
private fun MacroCard(
    macro: MacroConfig,
    canUse: Boolean,
    onUse: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
) {
    Card(onClick = onEdit, modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(macro.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(summary(macro), style = MaterialTheme.typography.bodyMedium)
            macro.problems().firstOrNull()?.let {
                Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            }
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 8.dp)) {
                Button(onClick = onUse, enabled = canUse && macro.isPlayable) {
                    Icon(Icons.Default.PlayArrow, contentDescription = null)
                    Spacer(Modifier.width(4.dp))
                    Text("Usar")
                }
                Spacer(Modifier.weight(1f))
                IconButton(onClick = onEdit) { Icon(Icons.Default.Edit, contentDescription = "Editar") }
                IconButton(onClick = onDelete) { Icon(Icons.Default.Delete, contentDescription = "Eliminar") }
            }
        }
    }
}

private fun summary(m: MacroConfig): String {
    val repeat = if (m.repeat == 0) "sin fin" else "${m.repeat} veces"
    return when (m.mode) {
        PlaybackMode.RANDOM ->
            "Aleatoria · cada ${m.interval.baseMs} ms ±${m.interval.jitterPercent} % · " +
                "${m.actions.size} acciones · $repeat"
        PlaybackMode.SEQUENCE ->
            "Secuencia · ${m.steps.size} pasos · variación ±${m.interval.jitterPercent} % · $repeat"
    }
}

@Composable
private fun AccessibilityCard() {
    val context = LocalContext.current
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Activa el servicio de accesibilidad", style = MaterialTheme.typography.titleMedium)
            Text(
                "La app lo necesita para tocar, deslizar y grabar en otras apps. En Ajustes > " +
                    "Accesibilidad, busca \"App Macro\" y actívalo.",
            )
            Button(onClick = {
                context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            }) { Text("Abrir ajustes de accesibilidad") }
            Text(
                "¿Aparece \"Ajuste restringido\"? Android lo bloquea en apps instaladas desde un APK. " +
                    "Abre la info de la app, toca ⋮ (arriba a la derecha) > \"Permitir ajustes " +
                    "restringidos\" y vuelve a intentarlo.",
                style = MaterialTheme.typography.bodySmall,
            )
            OutlinedButton(onClick = {
                context.startActivity(
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null)),
                )
            }) { Text("Abrir info de la app") }
        }
    }
}

@Composable
private fun NotificationPermissionCard() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
    val context = LocalContext.current
    var granted by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) ==
                PackageManager.PERMISSION_GRANTED,
        )
    }
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted = it }
    if (granted) return
    Card {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Notificación con botón Detener (opcional)", style = MaterialTheme.typography.titleSmall)
            Text("Te permite detener la macro desde la barra de notificaciones.")
            FilledTonalButton(onClick = { launcher.launch(Manifest.permission.POST_NOTIFICATIONS) }) {
                Text("Permitir notificaciones")
            }
        }
    }
}

@Composable
private fun PanelActiveCard(state: PanelState) {
    val text = when (state) {
        is PanelState.Running -> "En marcha: ${state.macro.name} (${state.events} eventos)"
        is PanelState.Recording -> "Grabando para: ${state.macroName} (${state.gestures} gestos)"
        is PanelState.Ready -> when (val m = state.mode) {
            is PanelMode.Play -> "Panel abierto para: ${m.macro.name}"
            is PanelMode.Record -> "Panel de grabación abierto para: ${m.macroName}"
        }
        PanelState.Hidden -> return
    }
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(text, modifier = Modifier.weight(1f))
            TextButton(onClick = { MacroController.closePanel() }) { Text("Detener") }
        }
    }
}
