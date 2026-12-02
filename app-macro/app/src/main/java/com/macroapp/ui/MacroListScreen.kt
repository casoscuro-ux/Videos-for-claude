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
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.macroapp.R
import com.macroapp.shell.ShizukuBridge
import com.macroapp.shell.ShizukuStatus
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

    fun create(mode: PlaybackMode) {
        val m = newMacro("Macro ${macros.size + 1}", mode)
        scope.launch {
            repo.upsert(m)
            onEdit(m.id)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    val context = androidx.compose.ui.platform.LocalContext.current
                    val version = remember {
                        runCatching { context.packageManager.getPackageInfo(context.packageName, 0).versionName }.getOrNull()
                    }
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text("App Macro", style = MaterialTheme.typography.titleLarge)
                        if (version != null) {
                            Text(
                                "  v$version",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(bottom = 2.dp),
                            )
                        }
                    }
                },
                actions = {
                    ServiceStatus(connected)
                    DiagnosticsMenu()
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background),
            )
        },
        floatingActionButton = {
            if (macros.isNotEmpty()) {
                ExtendedFloatingActionButton(
                    onClick = { create(PlaybackMode.RANDOM) },
                    icon = { AppIcon(R.drawable.ic_add, null) },
                    text = { Text("Nueva") },
                    containerColor = MaterialTheme.colorScheme.primary,
                    contentColor = MaterialTheme.colorScheme.onPrimary,
                )
            }
        },
    ) { padding ->
        LazyColumn(
            contentPadding = PaddingValues(
                start = 12.dp,
                end = 12.dp,
                top = padding.calculateTopPadding(),
                bottom = padding.calculateBottomPadding() + 88.dp,
            ),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (!connected) item { AccessibilityCard() }
            item { NotificationPermissionRow() }
            item { ShizukuRow() }
            if (panel != PanelState.Hidden) item { PanelActiveCard(panel) }
            if (macros.isEmpty()) {
                item { EmptyState(onRecord = { create(PlaybackMode.SEQUENCE) }, onRandom = { create(PlaybackMode.RANDOM) }) }
            }
            items(macros, key = { it.id }) { m ->
                MacroRow(
                    macro = m,
                    canUse = connected,
                    onUse = { onUse(m) },
                    onEdit = { onEdit(m.id) },
                    onDuplicate = {
                        scope.launch { repo.upsert(m.copy(id = UUID.randomUUID().toString(), name = "${m.name} (copia)")) }
                    },
                    onDelete = { toDelete = m },
                )
            }
        }
    }

    toDelete?.let { m ->
        AlertDialog(
            onDismissRequest = { toDelete = null },
            icon = { AppIcon(R.drawable.ic_delete, null, tint = MaterialTheme.colorScheme.error) },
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
private fun ServiceStatus(connected: Boolean) {
    val context = LocalContext.current
    Surface(
        onClick = { if (!connected) context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)) },
        shape = CircleShape,
        color = if (connected) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.errorContainer,
        modifier = Modifier.padding(end = 12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)) {
            Box(
                Modifier.size(8.dp).background(
                    if (connected) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.error,
                    CircleShape,
                ),
            )
            Spacer(Modifier.width(6.dp))
            Text(
                if (connected) "Servicio activo" else "Servicio inactivo",
                style = MaterialTheme.typography.labelMedium,
                color = if (connected) MaterialTheme.colorScheme.onSecondaryContainer else MaterialTheme.colorScheme.onErrorContainer,
            )
        }
    }
}

@Composable
private fun MacroRow(
    macro: MacroConfig,
    canUse: Boolean,
    onUse: () -> Unit,
    onEdit: () -> Unit,
    onDuplicate: () -> Unit,
    onDelete: () -> Unit,
) {
    var menu by remember { mutableStateOf(false) }
    val problem = macro.problems().firstOrNull()
    Card(
        onClick = onEdit,
        modifier = Modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(start = 12.dp, top = 10.dp, bottom = 10.dp, end = 2.dp),
        ) {
            IconBadge(
                modeIcon(macro.mode),
                background = MaterialTheme.colorScheme.primaryContainer,
                tint = MaterialTheme.colorScheme.onPrimaryContainer,
            )
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(macro.name, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(
                    problem ?: summary(macro),
                    style = MaterialTheme.typography.bodySmall,
                    color = if (problem != null) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            FilledIconButton(
                onClick = onUse,
                enabled = canUse && macro.isPlayable,
                colors = IconButtonDefaults.filledIconButtonColors(
                    containerColor = MaterialTheme.colorScheme.primary,
                    contentColor = MaterialTheme.colorScheme.onPrimary,
                ),
            ) { AppIcon(R.drawable.ic_play, "Usar macro") }
            Box {
                IconButton(onClick = { menu = true }) { AppIcon(R.drawable.ic_more_vert, "Más opciones") }
                DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                    DropdownMenuItem(
                        text = { Text("Editar") },
                        leadingIcon = { AppIcon(R.drawable.ic_edit, null) },
                        onClick = { menu = false; onEdit() },
                    )
                    DropdownMenuItem(
                        text = { Text("Duplicar") },
                        leadingIcon = { AppIcon(R.drawable.ic_copy, null) },
                        onClick = { menu = false; onDuplicate() },
                    )
                    DropdownMenuItem(
                        text = { Text("Eliminar", color = MaterialTheme.colorScheme.error) },
                        leadingIcon = { AppIcon(R.drawable.ic_delete, null, tint = MaterialTheme.colorScheme.error) },
                        onClick = { menu = false; onDelete() },
                    )
                }
            }
        }
    }
}

private fun summary(m: MacroConfig): String {
    val repeat = if (m.repeat == 0) "sin fin" else "${m.repeat}×"
    val pos = "±${m.positionJitterPx.toInt()} px"
    return when (m.mode) {
        PlaybackMode.RANDOM ->
            "Aleatoria · ${formatMs(m.interval.baseMs)} ±${m.interval.jitterPercent} % · $pos · ${m.actions.size} acc. · $repeat"
        PlaybackMode.SEQUENCE ->
            "Grabada · ${m.steps.size} pasos · ±${m.interval.jitterPercent} % · $pos · $repeat"
    }
}

@Composable
private fun EmptyState(onRecord: () -> Unit, onRandom: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        IconBadge(R.drawable.ic_tap, MaterialTheme.colorScheme.primaryContainer, MaterialTheme.colorScheme.onPrimaryContainer, size = 56.dp)
        Text("Crea tu primera macro", style = MaterialTheme.typography.titleLarge)
        Text(
            "Graba tus toques para repetirlos, o arma una macro que toque y deslice al azar.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )
        Button(onClick = onRecord, modifier = Modifier.fillMaxWidth()) {
            AppIcon(R.drawable.ic_record, null, size = 18.dp)
            Spacer(Modifier.width(8.dp))
            Text("Grabar mis toques")
        }
        OutlinedButton(onClick = onRandom, modifier = Modifier.fillMaxWidth()) {
            AppIcon(R.drawable.ic_shuffle, null, size = 18.dp)
            Spacer(Modifier.width(8.dp))
            Text("Macro aleatoria")
        }
    }
}

@Composable
private fun AccessibilityCard() {
    val context = LocalContext.current
    Card(
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
    ) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                AppIcon(R.drawable.ic_warning, null, tint = MaterialTheme.colorScheme.onErrorContainer, size = 20.dp)
                Spacer(Modifier.width(8.dp))
                Text(
                    "Activa el servicio de accesibilidad",
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onErrorContainer,
                )
            }
            Text(
                "Busca \"App Macro\" en Accesibilidad y actívalo. Si dice \"Ajuste restringido\": " +
                    "info de la app, menú de arriba a la derecha, \"Permitir ajustes restringidos\".",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onErrorContainer,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = { context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)) },
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 8.dp),
                ) { Text("Accesibilidad") }
                OutlinedButton(
                    onClick = {
                        context.startActivity(
                            Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null)),
                        )
                    },
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 8.dp),
                ) { Text("Info de la app") }
            }
        }
    }
}

@Composable
private fun NotificationPermissionRow() {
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
    Card(
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
    ) {
        Row(Modifier.padding(start = 12.dp, end = 4.dp, top = 4.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            AppIcon(R.drawable.ic_notifications, null, tint = MaterialTheme.colorScheme.secondary, size = 20.dp)
            Spacer(Modifier.width(10.dp))
            Text(
                "Pausar y detener desde las notificaciones",
                style = MaterialTheme.typography.bodySmall,
                modifier = Modifier.weight(1f),
            )
            TextButton(onClick = { launcher.launch(Manifest.permission.POST_NOTIFICATIONS) }) { Text("Permitir") }
        }
    }
}

/** Estado de Shizuku (grabación simultánea) y el paso que falta para activarla. */
@Composable
private fun ShizukuRow() {
    val context = LocalContext.current
    LaunchedEffect(Unit) { ShizukuBridge.init(context) }
    androidx.lifecycle.compose.LifecycleResumeEffect(Unit) {
        ShizukuBridge.refresh()
        onPauseOrDispose { }
    }
    val status by ShizukuBridge.status.collectAsStateWithLifecycle()

    fun openStore() {
        val market = Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=${ShizukuBridge.PACKAGE}"))
        val web = Intent(Intent.ACTION_VIEW, Uri.parse("https://shizuku.rikka.app/download/"))
        runCatching { context.startActivity(market) }.onFailure { runCatching { context.startActivity(web) } }
    }

    val (text, action) = when (status) {
        ShizukuStatus.READY -> "Grabación simultánea activa (Shizuku)" to null
        ShizukuStatus.NOT_INSTALLED -> "Grabación simultánea: instala Shizuku" to ("Instalar" to ::openStore)
        ShizukuStatus.OUTDATED -> "Grabación simultánea: actualiza Shizuku" to ("Actualizar" to ::openStore)
        ShizukuStatus.NOT_RUNNING -> "Shizuku está detenido: ábrelo e inícialo" to ("Abrir" to {
            context.packageManager.getLaunchIntentForPackage(ShizukuBridge.PACKAGE)?.let { context.startActivity(it) }
            Unit
        })
        ShizukuStatus.NO_PERMISSION -> "Da permiso a App Macro en Shizuku" to ("Permitir" to { ShizukuBridge.requestPermission() })
    }
    Card(
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLowest),
    ) {
        Row(
            Modifier.padding(start = 12.dp, end = 4.dp, top = 4.dp, bottom = 4.dp).heightIn(min = 48.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            AppIcon(
                if (status == ShizukuStatus.READY) R.drawable.ic_check else R.drawable.ic_record,
                null,
                tint = MaterialTheme.colorScheme.secondary,
                size = 20.dp,
            )
            Spacer(Modifier.width(10.dp))
            Text(text, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
            action?.let { (label, onClick) -> TextButton(onClick = onClick) { Text(label) } }
        }
    }
}

@Composable
private fun PanelActiveCard(state: PanelState) {
    val text = when (state) {
        is PanelState.Running ->
            (if (state.paused) "En pausa: " else "En marcha: ") + "${state.macro.name} · ${state.events} eventos"
        is PanelState.Recording -> "Grabando: ${state.macroName} · ${state.gestures} gestos"
        is PanelState.Recorded -> "Grabación lista: ${state.macroName} · ${state.gestures} gestos"
        is PanelState.Ready -> when (val m = state.mode) {
            is PanelMode.Play -> "Panel abierto: ${m.macro.name}"
            is PanelMode.Record -> "Panel de grabación: ${m.macroName}"
        }
        PanelState.Hidden -> return
    }
    Card(
        shape = MaterialTheme.shapes.medium,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary),
    ) {
        Row(Modifier.padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(8.dp).background(MaterialTheme.colorScheme.secondary, CircleShape))
            Spacer(Modifier.width(10.dp))
            Text(
                text,
                modifier = Modifier.weight(1f),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onPrimary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            TextButton(onClick = { MacroController.closePanel() }) {
                Text("Detener", color = MaterialTheme.colorScheme.secondary)
            }
        }
    }
}

/** Menú con "Copiar registro": lo que pasó con los gestos, para pegarlo en un mensaje si algo falla. */
@Composable
private fun DiagnosticsMenu() {
    val context = androidx.compose.ui.platform.LocalContext.current
    var open by remember { mutableStateOf(false) }
    Box {
        IconButton(onClick = { open = true }) { AppIcon(R.drawable.ic_more_vert, "Más opciones") }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            DropdownMenuItem(
                text = { Text("Copiar registro de diagnóstico") },
                leadingIcon = { AppIcon(R.drawable.ic_copy, null, size = 20.dp) },
                onClick = {
                    open = false
                    val version = runCatching {
                        context.packageManager.getPackageInfo(context.packageName, 0).versionName
                    }.getOrNull()
                    val clipboard = context.getSystemService(android.content.ClipboardManager::class.java)
                    clipboard.setPrimaryClip(
                        android.content.ClipData.newPlainText("Registro App Macro", com.macroapp.service.DiagLog.dump(version)),
                    )
                    android.widget.Toast.makeText(context, "Registro copiado: pégalo en tu mensaje", android.widget.Toast.LENGTH_SHORT).show()
                },
            )
        }
    }
}
