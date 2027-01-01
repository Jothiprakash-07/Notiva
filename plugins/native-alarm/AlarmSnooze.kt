package com.notiva.alarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import org.json.JSONObject

/** Separate from schedule: records. Never feed these snapshots into next() or armPre(). */
object AlarmSnooze {
  private const val PREFIX = "snooze:"
  private const val OWNER = "snooze_owner"
  private const val MINUTES = "snooze_minutes"
  private val choices = setOf(5, 10, 15, 20)
  fun minutes(c: Context) = (AlarmStore.soundPrefs(c).all[MINUTES] as? String)
    ?.toIntOrNull()?.takeIf { it in choices } ?: 5

  fun setMinutes(c: Context, value: Double) {
    val duration = choices.firstOrNull { it.toDouble() == value } ?: 5
    check(AlarmStore.soundPrefs(c).edit().putString(MINUTES, duration.toString()).commit()) {
      "Could not save snooze duration."
    }
  }

  private fun records(c: Context) = AlarmStore.prefs(c).all.filterKeys { it.startsWith(PREFIX) }
    .values.map { JSONObject(it as String) }

  private fun pending(c: Context, id: String) = PendingIntent.getBroadcast(c, 0,
    AlarmStore.intent(c, id).setAction("snooze-fire"),
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

  private fun arm(c: Context, record: JSONObject) {
    val show = PendingIntent.getActivity(c, 0, c.packageManager.getLaunchIntentForPackage(c.packageName)!!,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    AlarmStore.manager(c).setAlarmClock(AlarmManager.AlarmClockInfo(record.getLong("snoozeAt"), show),
      pending(c, record.getString("id")))
  }

  @Synchronized fun defer(c: Context, members: List<JSONObject>, pressedAt: Long) {
    check(AlarmStore.allowed(c)) { "Allow Alarms & reminders access to snooze." }
    val owner = AlarmStore.prefs(c).getString(OWNER, null)
    check(owner == null || (owner.isNotEmpty() && members.all { it.getString("itemId").contains(owner) })) {
      "This alarm belongs to a different account."
    }
    val trigger = pressedAt + minutes(c) * 60_000L
    val fresh = members.distinctBy { it.getString("id") }.filterNot {
      AlarmStore.prefs(c).contains(PREFIX + it.getString("id"))
    }.map { JSONObject(it.toString()).put("snoozeAt", trigger) }
    val editor = AlarmStore.prefs(c).edit()
    fresh.forEach { editor.putString(PREFIX + it.getString("id"), it.toString()) }
    try {
      check(editor.commit())
      fresh.forEach { arm(c, it) }
    } catch (e: Exception) {
      fresh.forEach { discard(c, it.getString("id")) }
      throw e
    }
  }

  private fun discard(c: Context, id: String) {
    check(AlarmStore.prefs(c).edit().remove(PREFIX + id).commit())
    AlarmStore.manager(c).cancel(pending(c, id))
  }

  // A fired one-shot has no schedule: record left. A new schedule under that ID
  // replaces it. A normal series rearm must leave unresolved occurrences alone.
  @Synchronized fun reconcileSchedule(c: Context, previous: JSONObject?, data: JSONObject) {
    val source = data.getString("id")
    val changed = previous != null && (
      previous.optLong("startAt") != data.optLong("startAt") ||
      previous.optString("weeklyDays") != data.optString("weeklyDays") ||
      previous.optJSONObject("sharedRecurrence")?.optLong("scheduleRevision") !=
        data.optJSONObject("sharedRecurrence")?.optLong("scheduleRevision")
    )
    if (changed || data.optString("repeat") == "none") {
      cancel(c, source)
      return
    }
    val excluded = data.optJSONArray("excludedDates") ?: return
    if (excluded.length() == 0) return
    forSource(c, source).forEach { snapshot ->
      val date = AlarmStore.dayKey(snapshot.getLong("nextAt"))
      if ((0 until excluded.length()).any { excluded.optString(it) == date }) {
        discard(c, snapshot.getString("id"))
      }
    }
  }

  @Synchronized fun cancel(c: Context, id: String) {
    records(c).filter { it.getString("id") == id || it.optString("snoozeSource") == id }
      .forEach { discard(c, it.getString("id")) }
  }

  @Synchronized fun retainAccount(c: Context, marker: String?) {
    check(AlarmStore.prefs(c).edit().putString(OWNER, marker.orEmpty()).commit())
    records(c).filter { marker == null || !it.getString("itemId").contains(marker) }
      .forEach { discard(c, it.getString("id")) }
  }

  @Synchronized fun forSource(c: Context, id: String) = records(c).filter {
    it.optString("snoozeSource", it.getString("id")) == id
  }

  @Synchronized fun restore(c: Context) {
    if (!AlarmStore.allowed(c)) return
    records(c).forEach { record ->
      try { arm(c, record) }
      catch (e: Exception) {
        android.util.Log.e("NotivaAlarm", "Could not restore snoozed alarm", e)
        android.widget.Toast.makeText(c, "Could not restore snooze. Check Alarms & reminders access.", android.widget.Toast.LENGTH_LONG).show()
      }
    }
  }

  @Synchronized fun fire(c: Context, id: String, now: Long) {
    val raw = AlarmStore.prefs(c).getString(PREFIX + id, null) ?: return
    val record = JSONObject(raw)
    val trigger = record.getLong("snoozeAt")
    if (now < trigger) return
    val batch = records(c).filter {
      it.getLong("snoozeAt") == trigger && AlarmStore.groupSlot(it) == AlarmStore.groupSlot(record)
    }
    AlarmStore.startRinging(c, batch)
    batch.forEach { discard(c, it.getString("id")) }
  }
}
