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
import android.view.Choreographer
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
import com.macroapp.engine.ResolvedStroke
import com.macroapp.engine.Scheduler
import com.macroapp.engine.Step
import com.macroapp.engine.resolveExact
import com.macroapp.service.PanelColors.BEIGE
import com.macroapp.service.PanelColors.CREAM
import com.macroapp.service.PanelColors.GOLD
import com.macroapp.service.PanelColors.NAVY
import com.macroapp.service.PanelColors.NAVY_LIGHT
import com.macroapp.service.PanelColors.RED
import com.macroapp.ui.screenSizePx
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

/**
 * Servicio de accesibilidad: ejecuta los gestos (dispatchGesture), muestra el panel
 * flotante y graba los gestos del usuario (incluidos los de varios dedos).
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
    private var saveJob: Job? = null
    private var receiverRegistered = false
    private var notificationKey: String? = null

    // Reproducción. El paso pendiente se conserva al pausar para retomar justo ahí.
    private var runJob: Job? = null
    private var runMacro: MacroConfig? = null
    private var scheduler: Scheduler? = null
    private var pendingStep: Step? = null
    private var events = 0

    // Grabación.
    private var recorder: GestureRecorder? = null
    private var replayJob: Job? = null
    private var replaying = false
    private var injecting = false
    private var injectedHitOverlay = false

    private val receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when (intent.action) {
                // Igual que el botón del panel: con una macro en marcha la detiene; si no, cierra el panel.
                ACTION_STOP -> if (runMacro != null) stopRun(updateState = true) else closePanel()
                ACTION_TOGGLE_PAUSE -> togglePause()
            }
        }
    }

    override fun onServiceConnected() {
        windowManager = getSystemService(WindowManager::class.java)
        repo = MacroRepository.get(this)
        ContextCompat.registerReceiver(
            this, receiver,
            IntentFilter().apply {
                addAction(ACTION_STOP)
                addAction(ACTION_TOGGLE_PAUSE)
            },
            ContextCompat.RECEIVER_NOT_EXPORTED,
        )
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
        if (panel != null) closePanel()
        if (receiverRegistered) {
            runCatching { unregisterReceiver(receiver) }
            receiverRegistered = false
        }
        MacroController.detach(this)
    }

    // ---------------------------------------------------------------- panel

    /** Muestra el panel flotante (cierra el anterior si lo hubiera). */
    fun showPanel(newMode: PanelMode) {
        if (panel != null) closePanel()
        mode = newMode
        panel = FloatingPanel(this, windowManager).also { it.show() }
        setState(PanelState.Ready(newMode))
    }

    /** Detiene todo, guarda lo grabado y quita el panel. Se queda en la app actual. */
    fun closePanel() {
        if (recorder != null) {
            val n = finishRecording()
            if (n > 0) toast("Guardados $n gestos")
        }
        stopRun(updateState = false)
        overlay?.hide()
        overlay = null
        panel?.hide()
        panel = null
        mode = null
        setState(PanelState.Hidden)
    }

    private fun setState(state: PanelState) {
        MacroController.setState(state)
        renderPanel(state)
        // La notificación solo cambia cuando cambia lo que muestra (no en cada evento).
        val key = when (state) {
            PanelState.Hidden -> "hidden"
            is PanelState.Ready -> "ready"
            is PanelState.Running -> "running-${state.paused}"
            is PanelState.Recording -> "recording"
            is PanelState.Recorded -> "recorded"
        }
        if (key != notificationKey) {
            notificationKey = key
            updateNotification(state)
        }
    }

    private fun button(icon: Int, background: Int, tint: Int, description: String, onClick: () -> Unit) =
        PanelButton(icon, background, tint, description, onClick)

    private val closeButton get() = button(R.drawable.ic_close, NAVY_LIGHT, CREAM, "Cerrar panel") { closePanel() }
    private fun playButton(description: String, onClick: () -> Unit) = button(R.drawable.ic_play, CREAM, NAVY, description, onClick)
    private fun recordButton(description: String, onClick: () -> Unit) = button(R.drawable.ic_record, RED, CREAM, description, onClick)

    private fun renderPanel(state: PanelState) {
        val p = panel ?: return
        when (state) {
            is PanelState.Ready -> when (val m = state.mode) {
                is PanelMode.Play -> p.render(
                    m.macro.name, state.note ?: "Pulsa Iniciar", "ready-play-${m.macro.id}",
                    listOf(playButton("Iniciar macro") { startRun(m.macro) }, closeButton),
                )
                is PanelMode.Record -> p.render(
                    "Grabar: ${m.macroName}", state.note ?: "Pulsa Grabar y usa la app", "ready-record",
                    listOf(recordButton("Empezar a grabar") { startRecording(m) }, closeButton),
                )
            }
            is PanelState.Running -> {
                val stop = button(R.drawable.ic_stop, GOLD, NAVY, "Detener macro") { stopRun(updateState = true) }
                if (state.paused) {
                    p.render(
                        state.macro.name, "En pausa · ${state.events} eventos", "paused-${state.macro.id}",
                        listOf(playButton("Reanudar macro") { resumeRun() }, stop, closeButton),
                    )
                } else {
                    p.render(
                        state.macro.name, "En marcha · ${state.events} eventos", "running-${state.macro.id}",
                        listOf(button(R.drawable.ic_pause, BEIGE, NAVY, "Pausar macro") { pauseRun() }, stop, closeButton),
                    )
                }
            }
            is PanelState.Recording -> p.render(
                "Grabando", "${state.gestures} gestos", "recording",
                listOf(button(R.drawable.ic_stop, RED, CREAM, "Terminar grabación") { stopRecording() }, closeButton),
            )
            is PanelState.Recorded -> p.render(
                "${state.gestures} gestos guardados", state.macroName, "recorded-${state.macroId}",
                listOf(
                    button(R.drawable.ic_edit, GOLD, NAVY, "Editar macro") { editMacro(state.macroId) },
                    playButton("Probar macro") { playSaved(state.macroId) },
                    recordButton("Grabar más") { (mode as? PanelMode.Record)?.let(::startRecording) },
                    closeButton,
                ),
            )
            PanelState.Hidden -> Unit
        }
    }

    /** Cierra el panel y abre la app directamente en el editor de la macro. */
    private fun editMacro(macroId: String) {
        closePanel() // si aún se grababa, esto lanza el guardado en saveJob
        val save = saveJob
        scope.launch {
            save?.join() // que lo grabado ya esté guardado al abrir el editor
            startActivity(
                Intent(this@MacroAccessibilityService, MainActivity::class.java)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                    .putExtra(MainActivity.EXTRA_EDIT_MACRO_ID, macroId),
            )
        }
    }

    /** Reproduce la macro tal como quedó guardada (incluida la grabación recién hecha). */
    private fun playSaved(macroId: String) {
        scope.launch {
            saveJob?.join()
            val macro = repo.macro(macroId).first()
            when {
                macro == null -> toast("La macro ya no existe")
                !macro.isPlayable -> toast(macro.problems().first())
                else -> {
                    mode = PanelMode.Play(macro)
                    startRun(macro)
                }
            }
        }
    }

    // ---------------------------------------------------------------- reproducir

    private fun startRun(macro: MacroConfig) {
        val s = runCatching { Scheduler.create(macro) }.getOrElse {
            toast(it.message ?: "La macro no se puede reproducir")
            return
        }
        stopRun(updateState = false)
        runMacro = macro
        scheduler = s
        pendingStep = null
        events = 0
        launchLoop()
    }

    private fun launchLoop() {
        val macro = runMacro ?: return
        val s = scheduler ?: return
        setState(PanelState.Running(macro, events))
        val job = scope.launch(start = CoroutineStart.LAZY) {
            var finished = false
            try {
                while (true) {
                    // Si se pausó durante la espera, se retoma este mismo paso.
                    val step = pendingStep ?: s.next()?.also { pendingStep = it } ?: break
                    delay(step.delayMs)
                    pendingStep = null
                    perform(step.action)
                    events++
                    setState(PanelState.Running(macro, events))
                }
                finished = true
            } finally {
                // Solo si este trabajo sigue siendo el actual (pausar o detener lo sueltan antes).
                if (runJob === coroutineContext[Job]) {
                    runJob = null
                    clearRun()
                    mode?.let { setState(PanelState.Ready(it, if (finished) "Terminada ($events eventos)" else null)) }
                }
            }
        }
        runJob = job
        job.start()
    }

    private fun pauseRun() {
        val job = runJob ?: return
        val macro = runMacro ?: return
        runJob = null
        job.cancel()
        setState(PanelState.Running(macro, events, paused = true))
    }

    private fun resumeRun() {
        if (runJob == null && runMacro != null) launchLoop()
    }

    private fun togglePause() {
        val st = MacroController.state.value as? PanelState.Running ?: return
        if (st.paused) resumeRun() else pauseRun()
    }

    private fun stopRun(updateState: Boolean) {
        val wasRunning = runMacro != null
        runJob?.cancel()
        runJob = null
        clearRun()
        if (updateState && wasRunning) mode?.let { setState(PanelState.Ready(it, "Detenida")) }
    }

    private fun clearRun() {
        runMacro = null
        scheduler = null
        pendingStep = null
    }

    private suspend fun perform(action: ResolvedAction): Boolean = when (action) {
        is ResolvedAction.Wait -> {
            delay(action.durationMs)
            true
        }
        is ResolvedAction.Tap -> dispatch(listOf(ResolvedStroke(listOf(action.point), 0, action.durationMs)))
        is ResolvedAction.Swipe -> dispatch(listOf(ResolvedStroke(action.points, 0, action.durationMs)))
        is ResolvedAction.Multi -> dispatch(action.strokes)
    }

    /**
     * Ejecuta un gesto (uno o varios dedos a la vez) y espera a que termine.
     * Devuelve `false` si Android lo rechazó o lo canceló (por ejemplo, porque tocaste la pantalla).
     */
    private suspend fun dispatch(strokes: List<ResolvedStroke>): Boolean {
        val gesture = runCatching { buildGesture(strokes) }.getOrNull() ?: return false
        return suspendCancellableCoroutine { cont ->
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
    }

    /** Ajusta el gesto a los límites de Android: dedos, duración total y bordes de la pantalla. */
    private fun buildGesture(strokes: List<ResolvedStroke>): GestureDescription {
        val (w, h) = screenSizePx(this)
        val maxDuration = GestureDescription.getMaxGestureDuration()
        val builder = GestureDescription.Builder()
        strokes.take(GestureDescription.getMaxStrokeCount()).forEach { s ->
            val start = s.startMs.coerceIn(0, maxDuration - 1)
            val duration = s.durationMs.coerceIn(1, maxDuration - start)
            val path = Path()
            s.points.forEachIndexed { i, p ->
                val x = p.x.coerceIn(0f, (w - 1).toFloat())
                val y = p.y.coerceIn(0f, (h - 1).toFloat())
                if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
            }
            builder.addStroke(GestureDescription.StrokeDescription(path, start, duration))
        }
        return builder.build()
    }

    // ---------------------------------------------------------------- grabar

    private val touchSink = object : TouchSink {
        override fun down(pointerId: Int, timeMs: Long, p: Point) {
            if (ignoreTouch()) return
            recorder?.pointerDown(pointerId, timeMs, p)
        }

        override fun move(pointerId: Int, timeMs: Long, p: Point) {
            if (ignoreTouch()) return
            recorder?.pointerMove(pointerId, timeMs, p)
        }

        override fun up(pointerId: Int, timeMs: Long, p: Point) {
            if (ignoreTouch()) return
            val rec = recorder ?: return
            val action = rec.pointerUp(pointerId, timeMs, p) ?: return
            (MacroController.state.value as? PanelState.Recording)?.let {
                setState(it.copy(gestures = rec.steps.size))
            }
            replay(action)
        }

        override fun cancel() {
            if (!replaying) recorder?.cancel()
        }
    }

    /**
     * Mientras se reenvía un gesto, lo que llegue a la capa no es del usuario: si llega
     * justo cuando se inyecta, es el propio gesto que chocó con la capa (se reintenta).
     */
    private fun ignoreTouch(): Boolean {
        if (!replaying) return false
        if (injecting) injectedHitOverlay = true
        return true
    }

    private fun startRecording(m: PanelMode.Record) {
        replayJob?.cancel()
        recorder = GestureRecorder(startedAtMs = SystemClock.uptimeMillis())
        overlay = RecordingOverlay(this, windowManager, touchSink).also { it.show() }
        panel?.bringToFront() // el panel debe quedar encima de la capa de grabación
        setState(PanelState.Recording(m.macroId, m.macroName, 0))
    }

    /**
     * Reenvía a la app de abajo el gesto recién grabado, para que el usuario vea su efecto.
     *
     * Android no deja que un toque real atraviese la capa y a la vez se registre, así que el
     * gesto se repite apenas se levanta el dedo: se espera solo lo justo (1 a 2 cuadros) para
     * que la capa deje pasar toques, y si aun así el gesto cae en la capa, se repite una vez.
     */
    private fun replay(action: MacroAction) {
        val gesture = action.resolveExact() ?: return
        replaying = true
        replayJob = scope.launch {
            try {
                overlay?.setTouchable(false)
                repeat(2) { attempt ->
                    awaitFrames(2)
                    injectedHitOverlay = false
                    injecting = true
                    perform(gesture)
                    injecting = false
                    if (!injectedHitOverlay) return@launch
                    if (attempt == 0) awaitFrames(1)
                }
            } finally {
                injecting = false
                overlay?.setTouchable(true)
                replaying = false
            }
        }
    }

    /** Espera [n] cuadros de pantalla (con tope por si la pantalla no está dibujando). */
    private suspend fun awaitFrames(n: Int) {
        repeat(n) {
            withTimeoutOrNull(FRAME_TIMEOUT_MS) {
                suspendCancellableCoroutine { cont ->
                    val cb = Choreographer.FrameCallback { if (cont.isActive) cont.resume(Unit) }
                    Choreographer.getInstance().postFrameCallback(cb)
                    cont.invokeOnCancellation { Choreographer.getInstance().removeFrameCallback(cb) }
                }
            }
        }
    }

    /** Botón Terminar: guarda y deja el panel con Editar / Probar / Grabar más (sin salir de la app). */
    private fun stopRecording() {
        val target = mode as? PanelMode.Record ?: return
        val n = finishRecording()
        setState(
            if (n > 0) {
                PanelState.Recorded(target.macroId, target.macroName, n)
            } else {
                PanelState.Ready(target, "No se grabó ningún gesto")
            },
        )
    }

    /** Quita la capa de grabación y guarda lo grabado. Devuelve cuántos gestos se guardaron. */
    private fun finishRecording(): Int {
        val rec = recorder ?: return 0
        val target = mode as? PanelMode.Record
        recorder = null
        replayJob?.cancel()
        overlay?.hide()
        overlay = null
        val steps = rec.steps
        if (target == null || steps.isEmpty()) return 0
        saveJob = scope.launch { repo.appendRecording(target.macroId, steps) }
        return steps.size
    }

    // ---------------------------------------------------------------- notificación

    private fun updateNotification(state: PanelState) {
        val nm = getSystemService(NotificationManager::class.java)
        val text = when (state) {
            PanelState.Hidden -> null
            is PanelState.Ready -> "Panel abierto: usa los botones del panel flotante"
            is PanelState.Running -> (if (state.paused) "Macro en pausa: " else "Macro en marcha: ") + state.macro.name
            is PanelState.Recording -> "Grabando gestos para: ${state.macroName}"
            is PanelState.Recorded -> "Grabación guardada en: ${state.macroName}"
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
        fun broadcast(code: Int, action: String) = PendingIntent.getBroadcast(
            this, code, Intent(action).setPackage(packageName),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val open = PendingIntent.getActivity(
            this, 1, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE,
        )
        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(getString(R.string.app_name))
            .setContentText(text)
            .setOngoing(true)
            .setContentIntent(open)
        if (state is PanelState.Running) {
            builder.addAction(
                if (state.paused) R.drawable.ic_play else R.drawable.ic_pause,
                if (state.paused) "Reanudar" else "Pausar",
                broadcast(2, ACTION_TOGGLE_PAUSE),
            )
        }
        builder.addAction(R.drawable.ic_stop, "Detener", broadcast(0, ACTION_STOP))
        nm.notify(NOTIFICATION_ID, builder.build())
    }

    private fun toast(text: String) = Toast.makeText(this, text, Toast.LENGTH_SHORT).show()

    private companion object {
        const val ACTION_STOP = "com.macroapp.action.STOP"
        const val ACTION_TOGGLE_PAUSE = "com.macroapp.action.TOGGLE_PAUSE"
        const val CHANNEL_ID = "macro_activa"
        const val NOTIFICATION_ID = 1
        const val FRAME_TIMEOUT_MS = 40L
    }
}
