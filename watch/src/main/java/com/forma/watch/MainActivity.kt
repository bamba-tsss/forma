package com.forma.watch

import android.app.Activity
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.content.res.ColorStateList
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.ceil

private const val LIGHT = 0xFFF7F7F5.toInt()
private const val GREY = 0xFFB5B5B8.toInt()
private const val TRACK = 0xFF2C2C30.toInt()
private const val SIGNAL = 0xFFFF5A1F.toInt()
private const val INK = 0xFF141416.toInt()

/** One screen: the set to do now, the rest countdown (number + ring) and the done key. */
class MainActivity : Activity() {
  private val main = Handler(Looper.getMainLooper())
  private lateinit var ring: Ring
  private lateinit var label: TextView
  private lateinit var big: TextView
  private lateinit var name: TextView
  private lateinit var sub: TextView
  private lateinit var key: TextView
  private var step: Step? = null
  private var rest: Rest? = null
  private var lastTap = 0L
  private var visible = false

  override fun onCreate(saved: Bundle?) {
    super.onCreate(saved)
    setContentView(build())
  }

  override fun onStart() {
    super.onStart()
    visible = true
    Store.onChange = { main.post { if (visible) render() } }
    render()
    sync.run()
  }

  override fun onStop() {
    visible = false
    Store.onChange = null
    main.removeCallbacks(tick)
    main.removeCallbacks(sync)
    super.onStop()
  }

  /** Asks the phone for the workout now and then while the screen is on; a lost message heals itself. */
  private val sync = object : Runnable {
    override fun run() {
      Link.send(this@MainActivity, hello = true)
      main.postDelayed(this, 10_000)
    }
  }

  private val tick = Runnable { drawTime() }

  private fun done() {
    val s = step ?: return
    val now = SystemClock.elapsedRealtime()
    if (now - lastTap < 1200) return // a double tap must not tick two sets
    lastTap = now
    key.performHapticFeedback(HapticFeedbackConstants.CONFIRM)
    Store.done(this, s.key)
    Link.send(this, hello = false)
  }

  private fun render() {
    val s = Store.screen(this)
    step = s.step
    rest = s.rest
    key.visibility = if (s.step != null) View.VISIBLE else View.GONE
    val note = if (s.waiting > 0 && !Link.near) "Celular longe · ${s.waiting} por enviar" else null
    if (s.step == null) {
      label.text = if (s.workoutId == null) "Forma" else "Tudo feito"
      name.text = when {
        s.workoutId != null -> "Termine o treino no celular"
        Link.near -> "Comece um treino no celular"
        else -> "Celular fora de alcance"
      }
      sub.text = note.orEmpty()
    }
    key.contentDescription = s.step?.let { "Feito: ${it.name}, ${it.label}, ${it.value}" }
    noteText = note
    drawTime()
  }

  private var noteText: String? = null

  /** The part that changes every second. */
  private fun drawTime() {
    main.removeCallbacks(tick)
    val now = System.currentTimeMillis()
    val r = rest?.takeIf { it.endsAt > now }
    val s = step
    if (r != null) {
      val left = ceil((r.endsAt - now) / 1000.0).toInt()
      big.text = "%d:%02d".format(left / 60, left % 60)
      ring.share = ((r.endsAt - now) / (r.total * 1000f)).coerceIn(0f, 1f)
      main.postDelayed(tick, ((r.endsAt - now) % 1000).coerceAtLeast(20))
    } else {
      ring.share = 0f
      big.text = s?.value.orEmpty()
    }
    big.visibility = if (big.text.isEmpty()) View.GONE else View.VISIBLE
    if (s != null) {
      label.text = if (r != null) "Descanso" else s.label
      name.text = s.name
      sub.text = noteText ?: if (r != null) "${short(s.label)} · ${s.value}" else s.goal.orEmpty()
    }
  }

  /** "série 2 de 4" -> "S2", "aquecimento 1 de 1" -> "W1", as on the phone: the line under the countdown is narrow. */
  private fun short(label: String) =
    (if (label.startsWith("aquecimento")) "W" else "S") + (Regex("\\d+").find(label)?.value ?: "")

  // ---- layout -------------------------------------------------------------------------------
  private fun dp(v: Int) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

  private fun text(font: String, sp: Float, color: Int, lines: Int) = TextView(this).apply {
    typeface = Typeface.createFromAsset(assets, font)
    setTextSize(TypedValue.COMPLEX_UNIT_SP, sp)
    setTextColor(color)
    gravity = Gravity.CENTER
    maxLines = lines
    ellipsize = TextUtils.TruncateAt.END
    includeFontPadding = false
  }

  private fun build(): View {
    ring = Ring(this)
    label = text("IBMPlexSansCondensed_500Medium.ttf", 13f, GREY, 1).apply { isAllCaps = true; letterSpacing = 0.06f }
    big = text("HankenGrotesk_300Light.ttf", 34f, LIGHT, 1).apply {
      fontFeatureSettings = "tnum"
      setAutoSizeTextTypeUniformWithConfiguration(18, 34, 1, TypedValue.COMPLEX_UNIT_SP)
    }
    name = text("HankenGrotesk_500Medium.ttf", 15f, LIGHT, 2)
    sub = text("IBMPlexSansCondensed_500Medium.ttf", 13f, GREY, 1)
    key = text("HankenGrotesk_500Medium.ttf", 17f, INK, 1).apply {
      text = "Feito"
      val face = GradientDrawable().apply { setColor(SIGNAL); cornerRadius = dp(22).toFloat() }
      background = RippleDrawable(ColorStateList.valueOf(0x33141416), face, null)
      isClickable = true
      setOnClickListener { done() }
    }
    val column = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL or Gravity.CENTER_VERTICAL
      // Above the done key, which sits on its own at the bottom (the round screen is only 192 dp high).
      setPadding(dp(22), dp(16), dp(22), dp(62))
      addView(label, LinearLayout.LayoutParams(dp(110), WRAP_CONTENT))
      addView(name, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(2) })
      addView(big, LinearLayout.LayoutParams(MATCH_PARENT, dp(38)))
      addView(sub, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))
    }
    return FrameLayout(this).apply {
      setBackgroundColor(Color.BLACK)
      addView(ring, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
      addView(column, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
      addView(key, FrameLayout.LayoutParams(dp(92), dp(44), Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL).apply { bottomMargin = dp(15) })
    }
  }
}

/** Rest left, around the edge of the round screen. Empty (not even the track) when there is no rest. */
class Ring(context: Context) : View(context) {
  private val density = resources.displayMetrics.density
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    style = Paint.Style.STROKE
    strokeWidth = 5 * density
    strokeCap = Paint.Cap.ROUND
  }
  var share = 0f
    set(v) { field = v; invalidate() }

  override fun onDraw(canvas: Canvas) {
    if (share <= 0f) return
    val inset = 5 * density
    paint.color = TRACK
    canvas.drawArc(inset, inset, width - inset, height - inset, 0f, 360f, false, paint)
    paint.color = LIGHT
    canvas.drawArc(inset, inset, width - inset, height - inset, -90f, 360f * share, false, paint)
  }
}
