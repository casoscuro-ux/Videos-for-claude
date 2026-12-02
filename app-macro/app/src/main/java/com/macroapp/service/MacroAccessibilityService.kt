package com.macroapp.service

import android.Manifest
import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Path
import android.os.Build
import android.os.SystemClock
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.widget.Toast
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.macroapp.MainActivity
import com.macroapp.R
import com.macroapp.data.MacroRepository
import com.macroapp.engine.GestureRecorder
import com.macroapp.engine.MacroAction
import com.macroapp.engine.MacroConfig
import com.macroapp.engine.Point
import com.macroapp.engine.ResolvedAction
import com.macroapp.engine.Scheduler
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

/**
 * Servicio de accesibilidad: ejecuta los toques y deslizamientos (dispatchGesture),
 * muestra el panel flotante y graba los gestos del usuario.
 *
 * Android mantiene vivo un servicio de accesibilidad activo, así que la macro sigue
 * corriendo aunque la app esté en segundo plano.
 */
class MacroAccessibilityService : AccessibilityService() {

    private val scope = MainScope()
    private lateinit var windowManager: WindowManager
    private lateinit var repo: MacroRepository

    private var panel: FloatingPanel? = null
    private var overlay: RecordingOverlay? = null
    private var mode: PanelMode? = null
    private var runJob: Job? = null
    private var recorder: GestureRecorder? = null
    private var replaying = false
    private var receiverRegistered = false

    private val stopReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) = closePanel(returnToApp = false)
    }

    override fun onServiceConnected() {
        windowManager = getSystemService(WindowManager::class.java)
        repo = MacroRepository.get(this)
        ContextCompat.registerReceiver(this, stopReceiver, IntentFilter(ACTION_STOP), ContextCompat.RECEIVER_NOT_EXPORTED)
        receiverRegistered = true
        MacroController.attach(this)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) = Unit

    override fun onInterrupt() = Unit

    override fun onUnbind(intent: Intent?): Boolean {
        teardown()
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        teardown()
        scope.cancel()
        super.onDestroy()
    }

    private fun teardown() {
        if (panel != null) closePanel(returnToApp = false)
        if (receiverRegistered) {
            runCatching { unregisterReceiver(stopReceiver) }
            receiverRegistered = false
        }
        MacroController.detach(this)
    }

    // ---------------------------------------------------------------- panel

    /** Muestra el panel flotante (cierra el anterior si lo hubiera). */
    fun showPanel(newMode: PanelMode) {
        if (panel != null) closePanel(returnToApp = false)
        mode = newMode
        panel = FloatingPanel(
            context = this,
            windowManager = windowManager,
            onMain = ::onMainButton,
            onClose = { closePanel(returnToApp = true) },
        ).also { it.show() }
        setState(PanelState.Ready(newMode))
    }

    /** Detiene todo, guarda lo grabado y quita el panel. */
    fun closePanel(returnToApp: Boolean) {
        if (recorder != null) finishRecording()
        stopRun(updateState = false)
        overlay?.hide()
        overlay = null
        panel?.hide()
        panel = null
        mode = null
        setState(PanelState.Hidden)
        if (returnToApp) openApp()
    }

    private fun onMainButton() {
        when (val s = MacroController.state.value) {
            is PanelState.Ready -> when (val m = s.mode) {
                is PanelMode.Play -> startRun(m.macro)
                is PanelMode.Record -> startRecording(m)
            }
            is PanelState.Running -> stopRun(updateState = true)
            is PanelState.Recording -> closePanel(returnToApp = true)
            PanelState.Hidden -> Unit
        }
    }

    private fun setState(state: PanelState) {
        val previous = MacroController.state.value
        MacroController.setState(state)
        renderPanel(state)
        // La notificación solo cambia cuando cambia el tipo de estado (no en cada evento).
        if (previous::class != state::class || state is PanelState.Ready) updateNotification(state)
    }

    private fun renderPanel(state: PanelState) {
        val p = panel ?: return
        when (state) {
            is PanelState.Ready -> when (val m = state.mode) {
                is PanelMode.Play -> p.render(
                    "${m.macro.name}\n${state.note ?: "Pulsa ▶ para empezar"}", "▶", GREEN, "Iniciar macro",
                )
                is PanelMode.Record -> p.render(
                    "Grabar en:\n${m.macroName}", "●", RED, "Empezar a grabar",
                )
            }
            is PanelState.Running -> p.render(
                "${state.macro.name}\n${state.events} eventos", "■", ORANGE, "Pausar macro",
            )
            is PanelState.Recording -> p.render(
                "Grabando\n${state.gestures} gestos", "■", RED, "Terminar y guardar",
            )
            PanelState.Hidden -> Unit
        }
    }

    private fun openApp() {
        startActivity(
            Intent(this, MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
        )
    }

    // ---------------------------------------------------------------- reproducir

    private fun startRun(macro: MacroConfig) {
        val scheduler = runCatching { Scheduler.create(macro) }.getOrElse {
            toast(it.message ?: "La macro no se puede reproducir")
            return
        }
        stopRun(updateState = false)
        setState(PanelState.Running(macro, 0))
        val job = scope.launch(start = CoroutineStart.LAZY) {
            var events = 0
            var finished = false
            try {
                while (true) {
                    val step = scheduler.next() ?: break
                    delay(step.delayMs)
                    perform(step.action)
                    events++
                    setState(PanelState.Running(macro, events))
                }
                finished = true
            } finally {
                // Solo si este trabajo sigue siendo el actual (no lo reemplazó otro ▶).
                if (runJob === coroutineContext[Job]) {
                    runJob = null
                    mode?.let { setState(PanelState.Ready(it, if (finished) "Terminada ($events eventos)" else null)) }
                }
            }
        }
        runJob = job
        job.start()
    }

    private fun stopRun(updateState: Boolean) {
        runJob?.cancel()
        runJob = null
        if (updateState) mode?.let { setState(PanelState.Ready(it, "En pausa")) }
    }

    private suspend fun perform(action: ResolvedAction) {
        when (action) {
            is ResolvedAction.Wait -> delay(action.durationMs)
            is ResolvedAction.Tap -> dispatch(pathOf(action.point), action.durationMs)
            is ResolvedAction.Swipe -> dispatch(pathOf(action.from, action.to), action.durationMs)
        }
    }

    /** Ejecuta un gesto y espera a que termine. Devuelve `false` si Android lo canceló. */
    private suspend fun dispatch(path: Path, durationMs: Long): Boolean = suspendCancellableCoroutine { cont ->
        val duration = durationMs.coerceIn(1, GestureDescription.getMaxGestureDuration())
        val gesture = GestureDescription.Builder()
            .addStroke(GestureDescription.StrokeDescription(path, 0, duration))
            .build()
        val callback = object : GestureResultCallback() {
            override fun onCompleted(g: GestureDescription) {
                if (cont.isActive) cont.resume(true)
            }

            override fun onCancelled(g: GestureDescription) {
                if (cont.isActive) cont.resume(false)
            }
        }
        if (!dispatchGesture(gesture, callback, null) && cont.isActive) cont.resume(false)
    }

    private fun pathOf(vararg points: Point) = Path().apply {
        points.forEachIndexed { i, p ->
            val x = p.x.coerceAtLeast(0f)
            val y = p.y.coerceAtLeast(0f)
            if (i == 0) moveTo(x, y) else lineTo(x, y)
        }
    }

    // ---------------------------------------------------------------- grabar

    private fun startRecording(m: PanelMode.Record) {
        recorder = GestureRecorder(startedAtMs = SystemClock.uptimeMillis())
        overlay = RecordingOverlay(this, windowManager, ::onRecordedGesture).also { it.show() }
        panel?.bringToFront() // el panel debe quedar encima de la capa de grabación
        setState(PanelState.Recording(m.macroId, m.macroName, 0))
    }

    private fun onRecordedGesture(downAtMs: Long, down: Point, upAtMs: Long, up: Point) {
        // Mientras se reenvía un gesto, lo que capte la capa es ese mismo gesto: no se graba.
        if (replaying) return
        val rec = recorder ?: return
        val action = rec.onGesture(downAtMs, down, upAtMs, up)
        (MacroController.state.value as? PanelState.Recording)?.let {
            setState(it.copy(gestures = rec.steps.size))
        }
        // Reenvía el gesto a la app de abajo para que el usuario vea lo que hizo.
        replaying = true
        scope.launch {
            try {
                overlay?.setTouchable(false)
                delay(PASS_THROUGH_SETTLE_MS) // que la capa deje pasar toques antes de reenviar
                when (action) {
                    is MacroAction.Tap -> perform(ResolvedAction.Tap(action.point, action.durationMs))
                    is MacroAction.Swipe -> perform(ResolvedAction.Swipe(action.from, action.to, action.durationMs))
                    else -> Unit
                }
            } finally {
                overlay?.setTouchable(true)
                replaying = false
            }
        }
    }

    private fun finishRecording() {
        val rec = recorder ?: return
        val target = mode as? PanelMode.Record
        recorder = null
        overlay?.hide()
        overlay = null
        val steps = rec.steps
        if (target != null && steps.isNotEmpty()) {
            scope.launch { repo.appendRecording(target.macroId, steps) }
            toast("Guardados ${steps.size} gestos en \"${target.macroName}\"")
        } else {
            toast("No se grabó ningún gesto")
        }
    }

    // ---------------------------------------------------------------- notificación

    private fun updateNotification(state: PanelState) {
        val nm = getSystemService(NotificationManager::class.java)
        val text = when (state) {
            PanelState.Hidden -> null
            is PanelState.Ready -> "Panel abierto: pulsa ▶ o ● en el panel flotante"
            is PanelState.Running -> "Macro en marcha: ${state.macro.name}"
            is PanelState.Recording -> "Grabando gestos para: ${state.macroName}"
        }
        if (text == null) {
            nm.cancel(NOTIFICATION_ID)
            return
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }
        nm.createNotificationChannel(
            NotificationChannel(CHANNEL_ID, "Macro activa", NotificationManager.IMPORTANCE_LOW),
        )
        val stop = PendingIntent.getBroadcast(
            this, 0, Intent(ACTION_STOP).setPackage(packageName),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val open = PendingIntent.getActivity(
            this, 1, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE,
        )
        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(getString(R.string.app_name))
            .setContentText(text)
            .setOngoing(true)
            .setContentIntent(open)
            .addAction(0, "Detener", stop)
            .build()
        nm.notify(NOTIFICATION_ID, notification)
    }

    private fun toast(text: String) = Toast.makeText(this, text, Toast.LENGTH_SHORT).show()

    private companion object {
        const val ACTION_STOP = "com.macroapp.action.STOP"
        const val CHANNEL_ID = "macro_activa"
        const val NOTIFICATION_ID = 1
        const val PASS_THROUGH_SETTLE_MS = 60L
        const val GREEN = 0xFF2E7D32.toInt()
        const val RED = 0xFFC62828.toInt()
        const val ORANGE = 0xFFEF6C00.toInt()
    }
}
