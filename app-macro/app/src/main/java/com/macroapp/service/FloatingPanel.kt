package com.macroapp.service

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

/** Botón redondo del panel. */
data class PanelButton(
    val label: String,
    val color: Int,
    val description: String,
    val onClick: () -> Unit,
)

/**
 * Panel flotante que queda encima de cualquier app: asa para arrastrar (⠿), título,
 * subtítulo y botones que cambian según el estado. Mantiene la pantalla encendida.
 */
class FloatingPanel(
    context: Context,
    private val windowManager: WindowManager,
) {
    private val ctx = context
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
        textSize = 20f
        setTextColor(0x99FFFFFF.toInt())
        setPadding(px(6), px(6), px(4), px(6))
        contentDescription = "Arrastrar panel"
    }

    private val title = TextView(context).apply {
        textSize = 13f
        typeface = Typeface.DEFAULT_BOLD
        setTextColor(0xFFFFFFFF.toInt())
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private val subtitle = TextView(context).apply {
        textSize = 11f
        setTextColor(0xFFB8B5D6.toInt())
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private val texts = LinearLayout(context).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(px(4), 0, px(10), 0)
        addView(title)
        addView(subtitle)
        layoutParams = LinearLayout.LayoutParams(px(118), LinearLayout.LayoutParams.WRAP_CONTENT)
    }

    private val buttons = LinearLayout(context).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
    }

    private val root = LinearLayout(context).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        background = GradientDrawable(
            GradientDrawable.Orientation.LEFT_RIGHT,
            intArrayOf(0xF2241F3D.toInt(), 0xF21A1730.toInt()),
        ).apply {
            cornerRadius = px(32).toFloat()
            setStroke(px(1), 0x40B39DFF)
        }
        setPadding(px(6), px(6), px(6), px(6))
        addView(handle)
        addView(texts)
        addView(buttons)
    }

    private var shown = false
    private var buttonsKey: String? = null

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

    /**
     * Actualiza textos y botones. Los botones solo se reconstruyen si cambia [key], para no
     * interrumpir un toque en curso cuando el contador se actualiza muchas veces por segundo.
     */
    fun render(titleText: String, subtitleText: String, key: String, newButtons: List<PanelButton>) {
        title.text = titleText
        subtitle.text = subtitleText
        if (key == buttonsKey) return
        buttonsKey = key
        buttons.removeAllViews()
        newButtons.forEachIndexed { i, b ->
            buttons.addView(roundButton(b).apply {
                layoutParams = LinearLayout.LayoutParams(px(44), px(44)).apply {
                    if (i > 0) marginStart = px(6)
                }
            })
        }
    }

    private fun roundButton(b: PanelButton) = TextView(ctx).apply {
        text = b.label
        textSize = 17f
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.CENTER
        setTextColor(0xFFFFFFFF.toInt())
        contentDescription = b.description
        background = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(b.color)
        }
        isClickable = true
        setOnClickListener { b.onClick() }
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
