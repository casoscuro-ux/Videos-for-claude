package com.macroapp.service

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.PointF
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.TextView
import com.macroapp.engine.Point

/** Lo que la capa de grabación informa de cada dedo (coordenadas de pantalla). */
interface TouchSink {
    fun down(pointerId: Int, timeMs: Long, p: Point)
    fun move(pointerId: Int, timeMs: Long, p: Point)
    fun up(pointerId: Int, timeMs: Long, p: Point)
    /** Android canceló el gesto (ej. otra ventana tomó el toque): se descarta. */
    fun cancel()
}

/**
 * Capa transparente a pantalla completa que captura los toques mientras se graba,
 * con todos los dedos (multi-touch) y cada punto intermedio del recorrido.
 *
 * Cada gesto terminado se pasa a la app de abajo (lo hace el servicio). Dibuja el rastro
 * de cada dedo para que se vea lo que quedó grabado.
 */
@SuppressLint("ClickableViewAccessibility")
class RecordingOverlay(
    context: Context,
    private val windowManager: WindowManager,
    private val sink: TouchSink,
    /**
     * Modo simultáneo (Shizuku): la capa no recibe toques, todo llega directo a la app y
     * el servicio dibuja el rastro con [trailDown], [trailMove] y [trailUp].
     */
    private val passive: Boolean = false,
) {
    private val dp = context.resources.displayMetrics.density

    private val params = WindowManager.LayoutParams(
        WindowManager.LayoutParams.MATCH_PARENT,
        WindowManager.LayoutParams.MATCH_PARENT,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        PixelFormat.TRANSLUCENT,
    ).apply {
        gravity = Gravity.TOP or Gravity.START
        if (passive) flags = flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
    }

    private val trails = TrailView(context, dp)

    private val frame = GradientDrawable().apply { setColor(0x0FA8443F) }
    private val labelBg = GradientDrawable().apply { cornerRadius = 20 * dp }
    private val label = TextView(context).apply {
        textSize = 13f
        setTextColor(PanelColors.CREAM)
        background = labelBg
        setPadding((16 * dp).toInt(), (8 * dp).toInt(), (16 * dp).toInt(), (8 * dp).toInt())
    }

    private val view = FrameLayout(context).apply {
        addView(trails, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        background = frame
        addView(
            label,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL,
            ).apply { bottomMargin = (96 * dp).toInt() },
        )
    }

    init {
        setReplaying(false)
    }

    /**
     * Marco rojo: grabando, se puede tocar. Marco dorado: se está pasando el gesto a la app;
     * hay que esperar a que vuelva el rojo antes del siguiente toque.
     */
    fun setReplaying(replaying: Boolean) {
        val color = if (replaying) PanelColors.GOLD else PanelColors.RED
        frame.setStroke((4 * dp).toInt(), color)
        labelBg.setColor(color)
        label.setTextColor(if (replaying) PanelColors.NAVY else PanelColors.CREAM)
        label.text = when {
            passive -> "Grabando · usa la app con normalidad"
            replaying -> "Pasando el gesto a la app · espera"
            else -> "Grabando · toca y desliza"
        }
    }

    /** Rastro de un dedo leído directo de la pantalla táctil (coordenadas de pantalla). */
    fun trailDown(id: Int, x: Float, y: Float) = trails.down(id, x - originX(), y - originY())
    fun trailMove(id: Int, x: Float, y: Float) = trails.move(id, x - originX(), y - originY())
    fun trailUp(id: Int) = trails.up(id)

    private val loc = IntArray(2)
    private fun originX(): Float { view.getLocationOnScreen(loc); return loc[0].toFloat() }
    private fun originY(): Float { view.getLocationOnScreen(loc); return loc[1].toFloat() }

    private var shown = false

    init {
        view.setOnTouchListener { _, e ->
            handle(e)
            trails.onTouch(e)
            true
        }
    }

    private fun handle(e: MotionEvent) {
        // Desplazamiento de la vista respecto de la pantalla (getRawX(i) es de API 29).
        val offX = e.rawX - e.x
        val offY = e.rawY - e.y
        fun at(i: Int) = Point(offX + e.getX(i), offY + e.getY(i))
        fun historical(i: Int, h: Int) = Point(offX + e.getHistoricalX(i, h), offY + e.getHistoricalY(i, h))

        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN, MotionEvent.ACTION_POINTER_DOWN -> {
                val i = e.actionIndex
                sink.down(e.getPointerId(i), e.eventTime, at(i))
            }
            MotionEvent.ACTION_MOVE -> {
                // Los puntos agrupados entre cuadros, para no perder la forma del recorrido.
                for (h in 0 until e.historySize) {
                    val t = e.getHistoricalEventTime(h)
                    for (i in 0 until e.pointerCount) sink.move(e.getPointerId(i), t, historical(i, h))
                }
                for (i in 0 until e.pointerCount) sink.move(e.getPointerId(i), e.eventTime, at(i))
            }
            MotionEvent.ACTION_POINTER_UP, MotionEvent.ACTION_UP -> {
                val i = e.actionIndex
                sink.up(e.getPointerId(i), e.eventTime, at(i))
            }
            MotionEvent.ACTION_CANCEL -> sink.cancel()
        }
    }

    fun show() {
        if (!shown) {
            windowManager.addView(view, params)
            shown = true
        }
    }

    fun hide() {
        if (shown) {
            runCatching { windowManager.removeView(view) }
            shown = false
        }
    }

    /** Con `false`, los toques pasan a la app de abajo (mientras se le pasa un gesto). */
    fun setTouchable(touchable: Boolean) {
        params.flags = if (touchable) {
            params.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
        } else {
            params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
        }
        if (shown) runCatching { windowManager.updateViewLayout(view, params) }
    }
}

/** Dibuja el recorrido de cada dedo; se borra solo un momento después de levantarlos. */
private class TrailView(context: Context, private val dp: Float) : View(context) {
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = PanelColors.GOLD
        style = Paint.Style.STROKE
        strokeWidth = 5 * dp
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private val dot = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = PanelColors.NAVY }
    private val paths = LinkedHashMap<Int, android.graphics.Path>()
    private val last = HashMap<Int, PointF>()
    private val fingers = HashSet<Int>()
    private val clear = Runnable {
        paths.clear()
        last.clear()
        invalidate()
    }

    fun onTouch(e: MotionEvent) {
        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN, MotionEvent.ACTION_POINTER_DOWN ->
                down(e.getPointerId(e.actionIndex), e.getX(e.actionIndex), e.getY(e.actionIndex))
            MotionEvent.ACTION_MOVE -> for (i in 0 until e.pointerCount) move(e.getPointerId(i), e.getX(i), e.getY(i))
            MotionEvent.ACTION_UP, MotionEvent.ACTION_POINTER_UP -> up(e.getPointerId(e.actionIndex))
            MotionEvent.ACTION_CANCEL -> {
                fingers.clear()
                postDelayed(clear, 700)
            }
        }
    }

    fun down(id: Int, x: Float, y: Float) {
        if (fingers.isEmpty()) {
            removeCallbacks(clear)
            paths.clear()
            last.clear()
        }
        fingers += id
        paths[id] = android.graphics.Path().apply { moveTo(x, y) }
        last[id] = PointF(x, y)
        invalidate()
    }

    fun move(id: Int, x: Float, y: Float) {
        val path = paths[id] ?: return
        path.lineTo(x, y)
        last[id] = PointF(x, y)
        invalidate()
    }

    fun up(id: Int) {
        fingers -= id
        if (fingers.isEmpty()) postDelayed(clear, 700)
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        paths.values.forEach { canvas.drawPath(it, paint) }
        last.values.forEach { canvas.drawCircle(it.x, it.y, 9 * dp, dot) }
    }
}
