package com.macroapp.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.macroapp.data.MacroRepository
import com.macroapp.engine.IntervalConfig
import com.macroapp.engine.MacroConfig
import com.macroapp.engine.PlaybackMode
import com.macroapp.service.MacroController
import com.macroapp.service.PanelMode
import com.macroapp.service.PanelState
import kotlinx.coroutines.launch
import java.util.UUID

/** Valores iniciales de una macro nueva: tiempo y posición con algo de variación natural. */
fun newMacro(name: String, mode: PlaybackMode = PlaybackMode.RANDOM) = MacroConfig(
    name = name,
    mode = mode,
    interval = IntervalConfig(baseMs = 1000, jitterPercent = 15),
    positionJitterPx = 8f,
)

@OptIn(ExperimentalLayoutApi::class)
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

    fun create(mode: PlaybackMode) {
        val m = newMacro("Macro ${macros.size + 1}", mode)
        scope.launch {
            repo.upsert(m)
            onEdit(m.id)
        }
    }

    Scaffold(
        contentWindowInsets = WindowInsets(0),
        floatingActionButton = {
            if (macros.isNotEmpty()) {
                ExtendedFloatingActionButton(
                    onClick = { create(PlaybackMode.RANDOM) },
                    icon = { Icon(Icons.Default.Add, contentDescription = null) },
                    text = { Text("Nueva macro") },
                    containerColor = MaterialTheme.colorScheme.primary,
                    contentColor = MaterialTheme.colorScheme.onPrimary,
                )
            }
        },
    ) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(bottom = padding.calculateBottomPadding() + 110.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item { Header(connected, macros.size) }
            val itemMod = Modifier.padding(horizontal = 16.dp)
            if (!connected) item { AccessibilityCard(itemMod) }
            item { NotificationPermissionCard(itemMod) }
            if (panel != PanelState.Hidden) item { PanelActiveCard(panel, itemMod) }
            if (macros.isEmpty()) {
                item { EmptyState(itemMod, onRecord = { create(PlaybackMode.SEQUENCE) }, onRandom = { create(PlaybackMode.RANDOM) }) }
            } else {
                item {
                    Text(
                        "Tus macros",
                        style = MaterialTheme.typography.titleMedium,
                        modifier = itemMod.padding(top = 4.dp),
                    )
                }
            }
            items(macros, key = { it.id }) { m ->
                MacroCard(
                    macro = m,
                    canUse = connected,
                    onUse = { onUse(m) },
                    onEdit = { onEdit(m.id) },
                    onDuplicate = {
                        scope.launch { repo.upsert(m.copy(id = UUID.randomUUID().toString(), name = "${m.name} (copia)")) }
                    },
                    onDelete = { toDelete = m },
                    modifier = itemMod,
                )
            }
        }
    }

    toDelete?.let { m ->
        AlertDialog(
            onDismissRequest = { toDelete = null },
            icon = { Text("🗑", fontSize = 28.sp) },
            title = { Text("¿Eliminar \"${m.name}\"?") },
            text = { Text("Se borrarán sus acciones y grabaciones. No se puede deshacer.") },
            confirmButton = {
                TextButton(onClick = {
                    scope.launch { repo.delete(m.id) }
                    toDelete = null
                }) { Text("Eliminar", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = { TextButton(onClick = { toDelete = null }) { Text("Cancelar") } },
        )
    }
}

@Composable
private fun Header(connected: Boolean, count: Int) {
    val context = LocalContext.current
    Box(
        Modifier
            .fillMaxWidth()
            .background(
                Brush.linearGradient(listOf(VioletDark, Violet, Coral)),
                RoundedCornerShape(bottomStart = 36.dp, bottomEnd = 36.dp),
            )
            .windowInsetsPadding(WindowInsets.statusBars)
            .padding(start = 24.dp, end = 24.dp, top = 20.dp, bottom = 28.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("👆", fontSize = 30.sp)
                Spacer(Modifier.width(10.dp))
                Text("App Macro", style = MaterialTheme.typography.headlineMedium, color = Color.White)
            }
            Text(
                "Toques y deslizamientos automáticos en cualquier app",
                style = MaterialTheme.typography.bodyMedium,
                color = Color.White.copy(alpha = 0.85f),
            )
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Surface(
                    shape = RoundedCornerShape(50),
                    color = Color.White.copy(alpha = 0.18f),
                    modifier = if (connected) {
                        Modifier
                    } else {
                        Modifier.clickable { context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)) }
                    },
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                    ) {
                        Box(
                            Modifier.size(8.dp).background(if (connected) Mint else Amber, CircleShape),
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            if (connected) "Servicio activo" else "Servicio desactivado · Activar",
                            color = Color.White,
                            style = MaterialTheme.typography.labelLarge,
                        )
                    }
                }
                if (count > 0) {
                    Surface(shape = RoundedCornerShape(50), color = Color.White.copy(alpha = 0.18f)) {
                        Text(
                            if (count == 1) "1 macro" else "$count macros",
                            color = Color.White,
                            style = MaterialTheme.typography.labelLarge,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun MacroCard(
    macro: MacroConfig,
    canUse: Boolean,
    onUse: () -> Unit,
    onEdit: () -> Unit,
    onDuplicate: () -> Unit,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var menu by remember { mutableStateOf(false) }
    val random = macro.mode == PlaybackMode.RANDOM
    val modeColor = if (random) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.tertiary
    Card(
        onClick = onEdit,
        modifier = modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.large,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
    ) {
        Column(Modifier.padding(start = 18.dp, end = 8.dp, top = 16.dp, bottom = 16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                EmojiBadge(modeSymbol(macro.mode), modeColor, size = 48.dp)
                Spacer(Modifier.width(14.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        macro.name,
                        style = MaterialTheme.typography.titleMedium,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        if (random) "Aleatoria" else "Grabada · en orden",
                        style = MaterialTheme.typography.bodySmall,
                        color = modeColor,
                    )
                }
                FilledIconButton(
                    onClick = onUse,
                    enabled = canUse && macro.isPlayable,
                    modifier = Modifier.size(52.dp),
                    colors = IconButtonDefaults.filledIconButtonColors(containerColor = Mint, contentColor = Color.White),
                ) {
                    Icon(Icons.Default.PlayArrow, contentDescription = "Usar macro", modifier = Modifier.size(30.dp))
                }
                Box {
                    IconButton(onClick = { menu = true }) {
                        Icon(Icons.Default.MoreVert, contentDescription = "Más opciones")
                    }
                    DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                        DropdownMenuItem(text = { Text("✎  Editar") }, onClick = { menu = false; onEdit() })
                        DropdownMenuItem(text = { Text("⧉  Duplicar") }, onClick = { menu = false; onDuplicate() })
                        DropdownMenuItem(
                            text = { Text("🗑  Eliminar", color = MaterialTheme.colorScheme.error) },
                            onClick = { menu = false; onDelete() },
                        )
                    }
                }
            }
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.padding(top = 12.dp, end = 10.dp),
            ) {
                if (random) {
                    InfoChip("⏱ cada ${formatMs(macro.interval.baseMs)} ±${macro.interval.jitterPercent} %")
                    InfoChip("${macro.actions.size} acciones")
                } else {
                    InfoChip("⏱ tiempos ±${macro.interval.jitterPercent} %")
                    InfoChip("${macro.steps.size} pasos")
                }
                InfoChip("📍 ±${macro.positionJitterPx.toInt()} px")
                InfoChip(if (macro.repeat == 0) "🔁 sin fin" else "🔁 ${macro.repeat}×")
            }
            macro.problems().firstOrNull()?.let {
                Text(
                    "⚠ $it",
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(top = 10.dp),
                )
            }
        }
    }
}

@Composable
private fun EmptyState(modifier: Modifier, onRecord: () -> Unit, onRandom: () -> Unit) {
    Column(
        modifier.fillMaxWidth().padding(top = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("✨", fontSize = 56.sp)
        Text("Crea tu primera macro", style = MaterialTheme.typography.titleLarge)
        Text(
            "Graba tus toques para repetirlos, o arma una macro que toque y deslice al azar.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )
        Spacer(Modifier.height(4.dp))
        Button(onClick = onRecord, modifier = Modifier.fillMaxWidth().height(52.dp)) {
            Text("●  Grabar mis toques")
        }
        OutlinedButton(onClick = onRandom, modifier = Modifier.fillMaxWidth().height(52.dp)) {
            Text("🎲  Macro aleatoria")
        }
    }
}

@Composable
private fun AccessibilityCard(modifier: Modifier) {
    val context = LocalContext.current
    SectionCard(
        symbol = "⚙",
        title = "Falta un paso",
        subtitle = "Activa el servicio de accesibilidad para tocar, deslizar y grabar en otras apps.",
        color = Amber,
        modifier = modifier,
    ) {
        Button(
            onClick = { context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)) },
            modifier = Modifier.fillMaxWidth(),
        ) { Text("1. Abrir ajustes de accesibilidad") }
        Text(
            "Busca \"App Macro\" y actívalo. Si aparece \"Ajuste restringido\", abre la info de la app, " +
                "toca ⋮ (arriba a la derecha) > \"Permitir ajustes restringidos\" y vuelve a intentarlo.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        OutlinedButton(
            onClick = {
                context.startActivity(
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null)),
                )
            },
            modifier = Modifier.fillMaxWidth(),
        ) { Text("2. Si hace falta: info de la app") }
    }
}

@Composable
private fun NotificationPermissionCard(modifier: Modifier) {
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
    SectionCard(
        symbol = "🔔",
        title = "Botón Detener en notificaciones",
        subtitle = "Opcional: detén la macro desde la barra de notificaciones.",
        color = MaterialTheme.colorScheme.primary,
        modifier = modifier,
    ) {
        FilledTonalButton(onClick = { launcher.launch(Manifest.permission.POST_NOTIFICATIONS) }) {
            Text("Permitir notificaciones")
        }
    }
}

@Composable
private fun PanelActiveCard(state: PanelState, modifier: Modifier) {
    val text = when (state) {
        is PanelState.Running -> "En marcha: ${state.macro.name} · ${state.events} eventos"
        is PanelState.Recording -> "Grabando: ${state.macroName} · ${state.gestures} gestos"
        is PanelState.Recorded -> "Grabación lista: ${state.macroName} · ${state.gestures} gestos"
        is PanelState.Ready -> when (val m = state.mode) {
            is PanelMode.Play -> "Panel abierto: ${m.macro.name}"
            is PanelMode.Record -> "Panel de grabación: ${m.macroName}"
        }
        PanelState.Hidden -> return
    }
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer),
    ) {
        Row(Modifier.padding(start = 16.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(10.dp).background(Mint, CircleShape))
            Spacer(Modifier.width(12.dp))
            Text(text, modifier = Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
            TextButton(onClick = { MacroController.closePanel() }) { Text("Detener") }
        }
    }
}
