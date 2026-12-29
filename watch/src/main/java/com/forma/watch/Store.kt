package com.forma.watch

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/** One set to do, as the phone described it. `row` is what gets saved, sent back untouched. */
data class Step(val key: String, val label: String, val name: String, val value: String, val goal: String?, val rest: Int,
  /** Timed set (plank, stretch): how long to hold, after `prep` seconds to get in position. */
  val seconds: Int?, val prep: Int)
data class Rest(val endsAt: Long, val total: Int)
/** A running hold: get in position until `startsAt`, hold until `endsAt`, then the set is ticked. */
data class Hold(val key: String, val startsAt: Long, val endsAt: Long)
data class Screen(val workoutId: String?, val step: Step?, val rest: Rest?, val hold: Hold?, val waiting: Int)

/**
 * The phone's last picture of the workout, plus what was ticked here and the phone has not saved yet
 * (`pending`). A pending set is hidden from the queue, so the watch moves on by itself without the phone.
 */
object Store {
  @Volatile var onChange: (() -> Unit)? = null

  private fun prefs(ctx: Context) = ctx.applicationContext.getSharedPreferences("forma", Context.MODE_PRIVATE)
  private fun state(ctx: Context) = JSONObject(prefs(ctx).getString("state", null) ?: "{}")
  private fun pending(ctx: Context) = JSONArray(prefs(ctx).getString("pending", null) ?: "[]")
  private fun JSONArray.objects() = (0 until length()).map { getJSONObject(it) }
  private fun JSONObject.text(k: String): String? = if (isNull(k)) null else optString(k)

  private fun readRest(o: JSONObject?): Rest? = o?.let { Rest(it.getLong("endsAt"), it.getInt("total")) }

  @Synchronized
  fun screen(ctx: Context): Screen {
    val s = state(ctx)
    val workout = s.text("workoutId")
    val mine = pending(ctx).objects().filter { it.optString("workoutId") == workout }
    val done = mine.map { it.getString("key") }.toSet()
    val next = s.optJSONArray("queue")?.objects()?.firstOrNull { it.getString("key") !in done }
    val rest = if (mine.isEmpty()) readRest(s.optJSONObject("rest"))
    else prefs(ctx).getString("rest", null)?.let { readRest(JSONObject(it)) }
    // A hold belongs to the set on screen: ticked or changed on the phone meanwhile, it is gone.
    val hold = readHold(ctx)?.takeIf { it.key == next?.getString("key") }
    return Screen(workout, next?.let(::readStep), if (hold == null) rest else null, hold, pending(ctx).objects().count { !it.optBoolean("received") })
  }

  private fun readStep(o: JSONObject): Step {
    val seconds = o.getJSONObject("row").optInt("duration_s").takeIf { it > 0 }
    return Step(
      o.getString("key"), o.getString("label"), o.getString("name"), o.getString("value"), o.text("goal"), o.optInt("rest"),
      seconds, o.optInt("prep", 5),
    )
  }

  private fun readHold(ctx: Context): Hold? = prefs(ctx).getString("hold", null)?.let {
    val o = JSONObject(it)
    Hold(o.getString("key"), o.getLong("startsAt"), o.getLong("endsAt"))
  }

  @Synchronized
  fun startHold(ctx: Context, step: Step) {
    val startsAt = System.currentTimeMillis() + step.prep * 1000L
    val o = JSONObject().put("key", step.key).put("startsAt", startsAt).put("endsAt", startsAt + (step.seconds ?: return) * 1000L)
    prefs(ctx).edit().putString("hold", o.toString()).commit()
    changed(ctx)
  }

  @Synchronized
  fun cancelHold(ctx: Context) {
    prefs(ctx).edit().remove("hold").commit()
    changed(ctx)
  }

  /** Ends the hold and ticks its set with the seconds held (the full time when it ran out). */
  @Synchronized
  fun finishHold(ctx: Context) {
    val h = screen(ctx).hold ?: return
    val held = Math.round((minOf(System.currentTimeMillis(), h.endsAt) - h.startsAt) / 1000.0).toInt()
    if (held < 1) cancelHold(ctx) else done(ctx, h.key, held)
  }

  /** A new picture from the phone. Older ones that arrive late are ignored. */
  @Synchronized
  fun receive(ctx: Context, json: String) {
    val s = runCatching { JSONObject(json) }.getOrNull() ?: return
    if (s.optLong("rev") < state(ctx).optLong("rev")) return
    val applied = s.optJSONArray("applied")?.let { a -> (0 until a.length()).map { a.getString(it) }.toSet() } ?: emptySet()
    val left = JSONArray()
    pending(ctx).objects().filter { it.getString("id") !in applied }.forEach { left.put(it) }
    prefs(ctx).edit().putString("state", json).putString("pending", left.toString()).commit()
    changed(ctx)
  }

  /** The phone has the set safely on disk: stop sending it. It stays hidden until the phone's picture includes it. */
  @Synchronized
  fun acknowledged(ctx: Context, id: String) {
    val list = JSONArray()
    val workout = state(ctx).text("workoutId")
    pending(ctx).objects().forEach {
      if (it.getString("id") == id) it.put("received", true)
      if (!it.optBoolean("received") || it.optString("workoutId") == workout) list.put(it)
    }
    prefs(ctx).edit().putString("pending", list.toString()).commit()
    onChange?.invoke()
  }

  /** Ticks the set on screen and starts its rest. `held`: seconds of a timed set. */
  @Synchronized
  fun done(ctx: Context, key: String, held: Int? = null) {
    val s = state(ctx)
    val step = s.optJSONArray("queue")?.objects()?.firstOrNull { it.getString("key") == key } ?: return
    val now = System.currentTimeMillis()
    val row = JSONObject(step.getJSONObject("row").toString())
    if (held != null) row.put("duration_s", held)
    val event = JSONObject()
      .put("id", UUID.randomUUID().toString()).put("workoutId", s.getString("workoutId"))
      .put("key", key).put("at", now).put("row", row)
    val rest = step.optInt("rest")
    val edit = prefs(ctx).edit().putString("pending", pending(ctx).put(event).toString()).remove("hold")
    if (rest > 0) edit.putString("rest", JSONObject().put("endsAt", now + rest * 1000L).put("total", rest).toString())
    else edit.remove("rest")
    edit.commit()
    changed(ctx)
  }

  @Synchronized
  fun unsent(ctx: Context): List<String> = pending(ctx).objects().filter { !it.optBoolean("received") }.map { it.toString() }

  /** Sets the alarm for the next moment to feel on the wrist: hold starts, hold ends or rest ends. */
  fun changed(ctx: Context) {
    val s = screen(ctx)
    val h = s.hold
    val now = System.currentTimeMillis()
    RestAlarm.set(ctx, if (h != null) (if (h.startsAt > now) h.startsAt else h.endsAt) else s.rest?.endsAt)
    onChange?.invoke()
  }
}
