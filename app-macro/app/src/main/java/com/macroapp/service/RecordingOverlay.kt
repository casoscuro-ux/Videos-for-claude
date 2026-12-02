package com.macroapp.service

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.view.Gravity
import android.view.MotionEvent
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
 */
@SuppressLint("ClickableViewAccessibility")
class RecordingOverlay(
    context: Context,
    private val windowManager: WindowManager,
    private val sink: TouchSink,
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
        // Marco rojo apagado alrededor de la pantalla: indica que se está grabando.
        background = GradientDrawable().apply {
            setColor(0x0FA8443F)
            setStroke((3 * dp).toInt(), 0xCCA8443F.toInt())
        }
        addView(
            TextView(context).apply {
                text = "Grabando · toca y desliza con normalidad"
                textSize = 13f
                setTextColor(PanelColors.CREAM)
                background = GradientDrawable().apply {
                    cornerRadius = 20 * dp
                    setColor(PanelColors.RED)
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

    init {
        view.setOnTouchListener { _, e ->
            handle(e)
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
