package com.macroapp.service

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.PixelFormat
import android.os.Build
import android.view.Gravity
import android.view.MotionEvent
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.TextView
import com.macroapp.engine.Point

/**
 * Capa transparente a pantalla completa que captura los toques y deslizamientos
 * mientras se graba. Cada gesto terminado se informa con [onGesture]; el servicio
 * lo reenvía a la app de abajo para que el usuario vea el efecto.
 */
@SuppressLint("ClickableViewAccessibility")
class RecordingOverlay(
    context: Context,
    private val windowManager: WindowManager,
    private val onGesture: (downAtMs: Long, down: Point, upAtMs: Long, up: Point) -> Unit,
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
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
    }

    private val view = FrameLayout(context).apply {
        // Marco rojo suave alrededor de la pantalla: indica que se está grabando.
        background = android.graphics.drawable.GradientDrawable().apply {
            setColor(0x0FFF1744)
            setStroke((3 * dp).toInt(), 0x99FF1744.toInt())
        }
        addView(
            TextView(context).apply {
                text = "●  Grabando · toca y desliza con normalidad"
                textSize = 13f
                setTextColor(0xFFFFFFFF.toInt())
                background = android.graphics.drawable.GradientDrawable().apply {
                    cornerRadius = 20 * dp
                    setColor(0xE6C62828.toInt())
                }
                setPadding((16 * dp).toInt(), (8 * dp).toInt(), (16 * dp).toInt(), (8 * dp).toInt())
            },
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT,
                FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL,
            ).apply { bottomMargin = (96 * dp).toInt() },
        )
    }

    private var shown = false
    private var downAt = 0L
    private var down: Point? = null

    init {
        view.setOnTouchListener { _, e ->
            when (e.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    downAt = e.eventTime
                    down = Point(e.rawX, e.rawY)
                }
                MotionEvent.ACTION_UP -> {
                    val start = down
                    down = null
                    if (start != null) onGesture(downAt, start, e.eventTime, Point(e.rawX, e.rawY))
                }
                MotionEvent.ACTION_CANCEL -> down = null
            }
            true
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

    /** Con `false`, los toques pasan a la app de abajo (mientras se reenvía un gesto). */
    fun setTouchable(touchable: Boolean) {
        params.flags = if (touchable) {
            params.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
        } else {
            params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
        }
        if (shown) runCatching { windowManager.updateViewLayout(view, params) }
    }
}
