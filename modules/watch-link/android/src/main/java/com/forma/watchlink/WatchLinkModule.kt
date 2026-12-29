package com.forma.watchlink

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WatchLinkModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()
  private val notify: () -> Unit = { runCatching { sendEvent("onInbox", emptyMap<String, Any>()) } }

  override fun definition() = ModuleDefinition {
    Name("WatchLink")

    Events("onInbox")

    OnCreate { WatchLink.onInbox = notify }

    OnDestroy { if (WatchLink.onInbox === notify) WatchLink.onInbox = null }

    Function("publish") { json: String -> WatchLink.publish(context, json) }

    Function("state") { WatchLink.state(context) }

    Function("inbox") { WatchLink.inbox(context) }

    Function("remove") { id: String -> WatchLink.remove(context, id) }
  }
}
