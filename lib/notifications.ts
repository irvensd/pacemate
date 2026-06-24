import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import type { AccountabilityNotificationPreference, WorkoutAccountabilityInvite } from '@/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const scheduledAccountabilityKeys = new Set<string>();

function accountabilityDedupeKey(inviteId: string, type: string): string {
  return `${inviteId}:${type}`;
}

function shouldScheduleAccountability(preference: AccountabilityNotificationPreference, important: boolean): boolean {
  if (preference === 'none') return false;
  if (preference === 'important_only' && !important) return false;
  return true;
}

export async function scheduleAccountabilityReminder(
  invite: WorkoutAccountabilityInvite,
  preference: AccountabilityNotificationPreference
) {
  if (Platform.OS === 'web') return;
  const important = invite.invite_type === 'train_together';
  if (!shouldScheduleAccountability(preference, important)) return;

  const key = accountabilityDedupeKey(invite.id, 'before');
  if (scheduledAccountabilityKeys.has(key)) return;
  scheduledAccountabilityKeys.add(key);

  const scheduledAt = new Date(invite.scheduled_at);
  const offsetMinutes = invite.invite_type === 'train_together' ? 30 : 8 * 60;
  const triggerAt = new Date(scheduledAt.getTime() - offsetMinutes * 60 * 1000);
  if (triggerAt.getTime() <= Date.now()) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title:
        invite.invite_type === 'train_together'
          ? 'Train together soon'
          : 'Accountability session today',
      body:
        invite.invite_type === 'train_together'
          ? 'Your shared workout starts soon.'
          : 'Your buddy is counting on you today.',
      data: { invite_id: invite.id, type: 'accountability_reminder_before' },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerAt,
    },
  });
}

export async function scheduleCompletionCheck(
  invite: WorkoutAccountabilityInvite,
  preference: AccountabilityNotificationPreference
) {
  if (Platform.OS === 'web') return;
  if (!shouldScheduleAccountability(preference, true)) return;

  const key = accountabilityDedupeKey(invite.id, 'after');
  if (scheduledAccountabilityKeys.has(key)) return;
  scheduledAccountabilityKeys.add(key);

  const bufferMs = 2 * 60 * 60 * 1000;
  const triggerAt = new Date(new Date(invite.scheduled_at).getTime() + bufferMs);
  if (triggerAt.getTime() <= Date.now()) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Completion check',
      body: 'Did your buddy get their session done?',
      data: { invite_id: invite.id, type: 'accountability_check_after' },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerAt,
    },
  });
}

export async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission not granted');
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Veyrivo',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#B8FF00',
    });
  }

  try {
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    return token;
  } catch (e) {
    console.log('Push token unavailable (expected in Expo Go):', e);
    return null;
  }
}

export async function scheduleWorkoutReminder(hour: number, minute: number) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Training day',
      body: 'Your partner is counting on you. Time to check in.',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export function setupNotificationListeners(
  onReceive?: (notification: Notifications.Notification) => void,
  onResponse?: (response: Notifications.NotificationResponse) => void
) {
  const receivedSub = Notifications.addNotificationReceivedListener((n) => onReceive?.(n));
  const responseSub = Notifications.addNotificationResponseReceivedListener((r) => onResponse?.(r));
  return () => {
    receivedSub.remove();
    responseSub.remove();
  };
}

export { isSupabaseConfigured };
