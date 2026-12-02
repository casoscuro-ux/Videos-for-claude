package com.macroapp.service

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Panel flotante que queda encima de cualquier app: arrastrar (⠿), estado,
 * botón principal (▶ ■ ●) y cerrar (✕). Mantiene la pantalla encendida mientras está visible.
 */
class FloatingPanel(
    context: Context,
    private val windowManager: WindowManager,
    onMain: () -> Unit,
    onClose: () -> Unit,
) {
    private val dp = context.resources.displayMetrics.density
    private fun px(v: Int) = (v * dp).toInt()

    private val params = WindowManager.LayoutParams(
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON,
        PixelFormat.TRANSLUCENT,
    ).apply {
        gravity = Gravity.TOP or Gravity.START
        x = px(12)
        y = px(140)
    }

    private val handle = TextView(context).apply {
        text = "⠿"
        textSize = 22f
        setTextColor(0xFFFFFFFF.toInt())
        setPadding(px(8), px(4), px(8), px(4))
        contentDescription = "Arrastrar panel"
    }

    private val status = TextView(context).apply {
        textSize = 12f
        setTextColor(0xFFFFFFFF.toInt())
        maxWidth = px(130)
        setPadding(px(4), 0, px(8), 0)
    }

    private val mainButton = roundButton(context, "▶", 0xFF2E7D32.toInt(), onMain)
    private val closeButton = roundButton(context, "✕", 0xFF616161.toInt(), onClose).apply {
        contentDescription = "Cerrar panel"
    }

    private val root = LinearLayout(context).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        background = GradientDrawable().apply {
            cornerRadius = px(30).toFloat()
            setColor(0xE6202124.toInt())
        }
        setPadding(px(4), px(6), px(6), px(6))
        addView(handle)
        addView(status)
        addView(mainButton)
        addView(View(context), LinearLayout.LayoutParams(px(6), 1))
        addView(closeButton)
    }

    private var shown = false

    init {
        handle.setOnTouchListener(DragListener())
    }

    fun show() {
        if (!shown) {
            windowManager.addView(root, params)
            shown = true
        }
    }

    fun hide() {
        if (shown) {
            runCatching { windowManager.removeView(root) }
            shown = false
        }
    }

    /** Vuelve a poner el panel encima de otras ventanas de la app (ej. la capa de grabación). */
    fun bringToFront() {
        hide()
        show()
    }

    fun render(statusText: String, mainLabel: String, mainColor: Int, mainDescription: String) {
        status.text = statusText
        mainButton.text = mainLabel
        mainButton.contentDescription = mainDescription
        (mainButton.background as GradientDrawable).setColor(mainColor)
    }

    private fun roundButton(context: Context, label: String, color: Int, onClick: () -> Unit) =
        TextView(context).apply {
            text = label
            textSize = 18f
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
            setTextColor(0xFFFFFFFF.toInt())
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(color)
            }
            layoutParams = LinearLayout.LayoutParams(px(46), px(46))
            isClickable = true
            setOnClickListener { onClick() }
        }

    private inner class DragListener : View.OnTouchListener {
        private var startX = 0
        private var startY = 0
        private var touchX = 0f
        private var touchY = 0f

        @SuppressLint("ClickableViewAccessibility")
        override fun onTouch(v: View, e: MotionEvent): Boolean {
            when (e.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    startX = params.x
                    startY = params.y
                    touchX = e.rawX
                    touchY = e.rawY
                }
                MotionEvent.ACTION_MOVE -> {
                    params.x = startX + (e.rawX - touchX).toInt()
                    params.y = startY + (e.rawY - touchY).toInt()
                    if (shown) windowManager.updateViewLayout(root, params)
                }
            }
            return true
        }
    }
}
