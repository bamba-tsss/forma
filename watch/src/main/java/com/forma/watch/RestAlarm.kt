package com.forma.watch

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.VibratorManager

/** Vibrates when the rest ends, also with the screen off: a system alarm, like a timer app. */
object RestAlarm {
  private fun intent(ctx: Context) =
    PendingIntent.getBroadcast(ctx, 1, Intent(ctx, RestReceiver::class.java), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

  /** One alarm at most: a new end replaces the old one; null or a past end cancels it. */
  fun set(ctx: Context, endsAt: Long?) {
    val alarms = ctx.getSystemService(AlarmManager::class.java)
    if (endsAt == null || endsAt <= System.currentTimeMillis()) return alarms.cancel(intent(ctx))
    val open = PendingIntent.getActivity(ctx, 2, Intent(ctx, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
    alarms.setAlarmClock(AlarmManager.AlarmClockInfo(endsAt, open), intent(ctx))
  }
}

class RestReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent) {
    // Alarm usage: Android ignores other vibrations from an app that is not on screen.
    ctx.getSystemService(VibratorManager::class.java).defaultVibrator.vibrate(
      VibrationEffect.createWaveform(longArrayOf(0, 400, 200, 400, 200, 400), -1),
      VibrationAttributes.createForUsage(VibrationAttributes.USAGE_ALARM),
    )
    Store.onChange?.invoke()
  }
}
