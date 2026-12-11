import * as Notifications from 'expo-notifications';

export interface ReminderScheduleResult {
  granted: boolean;
  notificationId: string | null;
}

/**
 * Requests notification permission and schedules a daily Travora travel
 * journal reminder. Cancels any previously scheduled reminder ID first to
 * avoid duplicate notifications.
 */
export async function enableJournalReminder(
  existingNotificationId: string | null,
): Promise<ReminderScheduleResult> {
  const existingPermissions = await Notifications.getPermissionsAsync();
  let granted = existingPermissions.granted;

  if (!granted) {
    const requested = await Notifications.requestPermissionsAsync();
    granted = requested.granted;
  }

  if (!granted) {
    return { granted: false, notificationId: null };
  }

  if (existingNotificationId) {
    await cancelJournalReminder(existingNotificationId);
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Travora Travel Journal',
      body: 'Take a moment to capture your latest travel memories and notes.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20,
      minute: 0,
    },
  });

  return { granted: true, notificationId };
}

export async function cancelJournalReminder(
  notificationId: string | null,
): Promise<void> {
  if (!notificationId) {
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore cancellation errors if the notification was already cleared.
  }
}
