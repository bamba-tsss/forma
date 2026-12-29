package com.forma.watchlink

import com.google.android.gms.wearable.MessageEvent
import com.google.android.gms.wearable.WearableListenerService

/** Messages from the watch. Runs on a background thread, with or without the app's screens. */
class WatchLinkService : WearableListenerService() {
  override fun onMessageReceived(event: MessageEvent) {
    when (event.path) {
      "/forma/hello" -> WatchLink.state(this)?.let { WatchLink.reply(this, "/forma/state", it) }
      "/forma/done" -> {
        val id = WatchLink.receive(this, String(event.data)) ?: return
        WatchLink.reply(this, "/forma/ack", id)
        // App running (also behind the lock screen): it saves the set now. Closed: when it opens next.
        WatchLink.onInbox?.invoke()
      }
    }
  }
}
