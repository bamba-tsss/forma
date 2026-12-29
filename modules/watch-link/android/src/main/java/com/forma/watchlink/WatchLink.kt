package com.forma.watchlink

import android.content.Context
import android.content.SharedPreferences
import com.google.android.gms.tasks.Tasks
import com.google.android.gms.wearable.Wearable
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * What the phone keeps for the watch, on disk so it survives the app being closed:
 * - `state`: the last picture of the workout sent by the app (JSON text), answered when the watch asks;
 * - `inbox`: sets ticked on the watch that the app has not saved in its database yet.
 */
internal object WatchLink {
  private const val STATE = "state"
  private const val INBOX = "inbox"
  private val sender = Executors.newSingleThreadExecutor()

  /** Set while the app's JavaScript is running. */
  @Volatile var onInbox: (() -> Unit)? = null

  private fun prefs(ctx: Context): SharedPreferences =
    ctx.applicationContext.getSharedPreferences("forma_watch_link", Context.MODE_PRIVATE)

  fun state(ctx: Context): String? = prefs(ctx).getString(STATE, null)

  fun publish(ctx: Context, json: String) {
    prefs(ctx).edit().putString(STATE, json).apply()
    val app = ctx.applicationContext
    sender.execute { runCatching { sendNearby(app, "/forma/state", json) } }
  }

  fun inbox(ctx: Context): String = prefs(ctx).getString(INBOX, "[]") ?: "[]"

  /** Saves the event before it is acknowledged (commit, not apply). False when it could not be read or saved. */
  @Synchronized
  fun receive(ctx: Context, json: String): String? {
    val event = runCatching { JSONObject(json) }.getOrNull() ?: return null
    val id = event.optString("id").ifEmpty { return null }
    val list = JSONArray(inbox(ctx))
    val known = (0 until list.length()).any { list.getJSONObject(it).optString("id") == id }
    if (!known) {
      list.put(event)
      if (!prefs(ctx).edit().putString(INBOX, list.toString()).commit()) return null
    }
    return id
  }

  @Synchronized
  fun remove(ctx: Context, id: String) {
    val list = JSONArray(inbox(ctx))
    val left = JSONArray()
    for (i in 0 until list.length()) list.getJSONObject(i).let { if (it.optString("id") != id) left.put(it) }
    prefs(ctx).edit().putString(INBOX, left.toString()).commit()
  }

  /** Only to a watch that is close by: a far one would be reached through Google's servers. Not on the main thread. */
  private fun sendNearby(ctx: Context, path: String, body: String) {
    val nodes = Tasks.await(Wearable.getNodeClient(ctx).connectedNodes, 10, TimeUnit.SECONDS)
    val client = Wearable.getMessageClient(ctx)
    for (n in nodes) if (n.isNearby) Tasks.await(client.sendMessage(n.id, path, body.toByteArray()), 10, TimeUnit.SECONDS)
  }

  fun reply(ctx: Context, path: String, body: String) {
    runCatching { sendNearby(ctx, path, body) }
  }
}
