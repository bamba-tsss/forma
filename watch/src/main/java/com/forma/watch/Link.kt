package com.forma.watch

import android.content.Context
import com.google.android.gms.tasks.Tasks
import com.google.android.gms.wearable.MessageEvent
import com.google.android.gms.wearable.Wearable
import com.google.android.gms.wearable.WearableListenerService
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Sends to the phone, only when it is close by (a far one would be reached through Google's servers). */
object Link {
  private val sender = Executors.newSingleThreadExecutor()
  @Volatile var near = true
    private set

  /** Sends every set the phone has not confirmed yet; `hello` also asks for the current workout. */
  fun send(context: Context, hello: Boolean, after: () -> Unit = {}) {
    val ctx = context.applicationContext
    sender.execute {
      val ok = runCatching {
        val nodes = Tasks.await(Wearable.getNodeClient(ctx).connectedNodes, 3, TimeUnit.SECONDS).filter { it.isNearby }
        val client = Wearable.getMessageClient(ctx)
        for (n in nodes) {
          for (e in Store.unsent(ctx)) Tasks.await(client.sendMessage(n.id, "/forma/done", e.toByteArray()), 3, TimeUnit.SECONDS)
          if (hello) Tasks.await(client.sendMessage(n.id, "/forma/hello", ByteArray(0)), 3, TimeUnit.SECONDS)
        }
        nodes.isNotEmpty()
      }.getOrDefault(false)
      if (ok != near) {
        near = ok
        Store.onChange?.invoke()
      }
      after()
    }
  }
}

/** Messages from the phone, also with the watch app closed (the rest alarm must still be set). */
class LinkService : WearableListenerService() {
  override fun onMessageReceived(event: MessageEvent) {
    when (event.path) {
      "/forma/state" -> {
        Store.receive(this, String(event.data))
        if (Store.unsent(this).isNotEmpty()) Link.send(this, hello = false)
      }
      "/forma/ack" -> Store.acknowledged(this, String(event.data))
    }
  }
}
