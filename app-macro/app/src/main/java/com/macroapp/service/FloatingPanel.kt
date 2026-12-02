package com.macroapp.service

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.ColorStateList
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.annotation.DrawableRes
import com.macroapp.R

/** Botón redondo del panel: un ícono sobre un color sólido. */
data class PanelButton(
    @DrawableRes val icon: Int,
    val background: Int,
    val tint: Int,
    val description: String,
    val onClick: () -> Unit,
)

/** Colores del panel (paleta de la app, sin degradados). */
object PanelColors {
    const val NAVY = 0xFF29314A.toInt()
    const val NAVY_LIGHT = 0xFF3A4360.toInt()
    const val CREAM = 0xFFEDE6DC.toInt()
    const val BEIGE = 0xFFDECAB0.toInt()
    const val GOLD = 0xFFAD9367.toInt()
    const val RED = 0xFFA8443F.toInt()
}

/**
 * Panel flotante que queda encima de cualquier app: asa para arrastrar, título,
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

    private val handle = ImageView(context).apply {
        setImageResource(R.drawable.ic_drag)
        imageTintList = ColorStateList.valueOf(PanelColors.BEIGE)
        alpha = 0.7f
        setPadding(px(4), px(10), px(2), px(10))
        contentDescription = "Arrastrar panel"
        layoutParams = LinearLayout.LayoutParams(px(26), px(44))
    }

    private val title = TextView(context).apply {
        textSize = 13f
        typeface = Typeface.DEFAULT_BOLD
        setTextColor(PanelColors.CREAM)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private val subtitle = TextView(context).apply {
        textSize = 11f
        setTextColor(PanelColors.BEIGE)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private val texts = LinearLayout(context).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(px(4), 0, px(8), 0)
        addView(title)
        addView(subtitle)
        layoutParams = LinearLayout.LayoutParams(px(112), LinearLayout.LayoutParams.WRAP_CONTENT)
    }

    private val buttons = LinearLayout(context).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
    }

    private val root = LinearLayout(context).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        background = GradientDrawable().apply {
            setColor(PanelColors.NAVY)
            cornerRadius = px(28).toFloat()
            setStroke(px(1), PanelColors.GOLD)
        }
        setPadding(px(4), px(6), px(6), px(6))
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

    /** Zona de la pantalla que ocupa el panel (para no grabar los toques sobre él). */
    fun boundsOnScreen(): android.graphics.Rect? {
        if (!shown || !root.isAttachedToWindow) return null
        val loc = IntArray(2)
        root.getLocationOnScreen(loc)
        return android.graphics.Rect(loc[0], loc[1], loc[0] + root.width, loc[1] + root.height)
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
                layoutParams = LinearLayout.LayoutParams(px(42), px(42)).apply {
                    if (i > 0) marginStart = px(6)
                }
            })
        }
    }

    private fun roundButton(b: PanelButton) = ImageView(ctx).apply {
        setImageResource(b.icon)
        imageTintList = ColorStateList.valueOf(b.tint)
        scaleType = ImageView.ScaleType.CENTER_INSIDE
        setPadding(px(10), px(10), px(10), px(10))
        contentDescription = b.description
        background = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(b.background)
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
                    if (shown) runCatching { windowManager.updateViewLayout(root, params) }
                }
            }
            return true
        }
    }
}
