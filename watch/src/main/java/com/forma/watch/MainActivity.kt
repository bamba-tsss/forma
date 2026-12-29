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
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.ceil

private const val LIGHT = 0xFFF7F7F5.toInt()
private const val GREY = 0xFFB5B5B8.toInt()
private const val TRACK = 0xFF2C2C30.toInt()
private const val SIGNAL = 0xFFFF5A1F.toInt()
private const val INK = 0xFF141416.toInt()

/**
 * One screen: the set to do now, the countdown (rest or hold: number + ring) and one key. Every line has a
 * fixed height and shrinks its text to fit, so nothing can push the key off the round screen (no scrolling).
 */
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
  private var hold: Hold? = null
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

  private fun press() {
    val s = step ?: return
    val tapped = SystemClock.elapsedRealtime()
    if (tapped - lastTap < 1200) return // a double tap must not tick two sets
    lastTap = tapped
    key.performHapticFeedback(HapticFeedbackConstants.CONFIRM)
    val h = hold
    when {
      h != null && now() < h.startsAt -> Store.cancelHold(this)
      h != null -> Store.finishHold(this)
      s.seconds != null -> Store.startHold(this, s)
      else -> Store.done(this, s.key)
    }
    Link.send(this, hello = false)
  }

  private fun render() {
    val s = Store.screen(this)
    step = s.step
    rest = s.rest
    hold = s.hold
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
    noteText = note
    drawTime()
  }

  private var noteText: String? = null

  private fun now() = System.currentTimeMillis()

  private fun countdown(endsAt: Long, total: Float, now: Long) {
    val left = ceil((endsAt - now) / 1000.0).toInt().coerceAtLeast(0)
    big.text = "%d:%02d".format(left / 60, left % 60)
    ring.share = ((endsAt - now) / total).coerceIn(0f, 1f)
    main.postDelayed(tick, ((endsAt - now) % 1000).coerceAtLeast(20))
  }

  /** The part that changes every second. */
  private fun drawTime() {
    main.removeCallbacks(tick)
    val now = now()
    val h = hold
    if (h != null && step != null) return drawHold(h, now)
    val r = rest?.takeIf { it.endsAt > now }
    val s = step
    if (r != null) {
      countdown(r.endsAt, r.total * 1000f, now)
    } else {
      ring.share = 0f
      big.text = s?.value.orEmpty()
    }
    big.visibility = if (big.text.isEmpty()) View.GONE else View.VISIBLE
    if (s != null) {
      label.text = if (r != null) "Descanso" else short(s.label)
      name.text = s.name
      sub.text = noteText ?: if (r != null) "${short(s.label).substringBefore(' ')} · ${s.value}" else s.goal.orEmpty()
      setKey(if (s.seconds != null) "Iniciar" else "Feito", s)
    }
  }

  /** A timed set: seconds to get in position, then the hold. The alarm ticks the set at zero, also with the screen off. */
  private fun drawHold(h: Hold, now: Long) {
    if (now > h.endsAt + 1500) { // the alarm never came (watch restarted): tick it here
      main.post { Store.finishHold(this); Link.send(this, hello = false) }
      return
    }
    val s = step ?: return
    val ready = now >= h.startsAt
    if (ready) countdown(h.endsAt, (h.endsAt - h.startsAt).toFloat(), now)
    else countdown(h.startsAt, s.prep * 1000f, now)
    big.visibility = View.VISIBLE
    label.text = if (ready) "Segure" else "Prepare-se"
    name.text = s.name
    sub.text = "${short(s.label).substringBefore(' ')} · ${s.value}"
    setKey(if (ready) "Feito" else "Cancelar", s)
  }

  private fun setKey(legend: String, s: Step) {
    key.text = legend
    key.contentDescription = "$legend: ${s.name}, ${s.label}, ${s.value}"
  }

  /** "série 2 de 4" -> "S2 de 4", "aquecimento 1 de 1" -> "W1 de 1", as on the phone: the round screen is narrow at the top. */
  private fun short(label: String) =
    label.replace("aquecimento ", "W").replace("série ", "S")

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

  /** Shrinks the text (never below `min`) until it fits the line's fixed box. */
  private fun TextView.fit(min: Int, max: Int) =
    setAutoSizeTextTypeUniformWithConfiguration(min, max, 1, TypedValue.COMPLEX_UNIT_SP)

  private fun build(): View {
    ring = Ring(this)
    label = text("IBMPlexSansCondensed_500Medium.ttf", 13f, GREY, 1).apply { isAllCaps = true; letterSpacing = 0.06f; fit(9, 13) }
    big = text("HankenGrotesk_300Light.ttf", 34f, LIGHT, 1).apply {
      fontFeatureSettings = "tnum"
      fit(18, 34)
    }
    name = text("HankenGrotesk_500Medium.ttf", 15f, LIGHT, 2).apply { fit(11, 15) }
    sub = text("IBMPlexSansCondensed_500Medium.ttf", 13f, GREY, 1).apply { fit(10, 13) }
    key = text("HankenGrotesk_500Medium.ttf", 16f, INK, 1).apply {
      text = "Feito"
      val face = GradientDrawable().apply { setColor(SIGNAL); cornerRadius = dp(22).toFloat() }
      background = RippleDrawable(ColorStateList.valueOf(0x33141416), face, null)
      isClickable = true
      setOnClickListener { press() }
    }
    val column = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL or Gravity.CENTER_VERTICAL
      // Above the done key, which sits on its own at the bottom (the round screen is only 192 dp high).
      setPadding(dp(26), dp(17), dp(26), dp(61))
      addView(label, LinearLayout.LayoutParams(dp(92), dp(17)))
      addView(name, LinearLayout.LayoutParams(MATCH_PARENT, dp(38)))
      addView(big, LinearLayout.LayoutParams(MATCH_PARENT, dp(40)))
      addView(sub, LinearLayout.LayoutParams(MATCH_PARENT, dp(18)))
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
