import { Platform } from 'react-native';

export interface NotificationScheduleOptions {
  id: string;
  title: string;
  body: string;
  triggerMinutesBefore: number; // e.g. 10 minutes prior
  slotStartTime: string;        // 'HH:mm'
  date: string;                // 'YYYY-MM-DD'
  data?: Record<string, any>;
}

class NotificationService {
  private hasPermission: boolean = false;

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const status = await Notification.requestPermission();
        this.hasPermission = status === 'granted';
        return this.hasPermission;
      }
      return false;
    }

    try {
      const Notifications = await import('expo-notifications');
      const { status } = await Notifications.requestPermissionsAsync();
      this.hasPermission = status === 'granted';
      return this.hasPermission;
    } catch {
      return false;
    }
  }

  async checkPermissionStatus(): Promise<boolean> {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        return Notification.permission === 'granted';
      }
      return false;
    }

    try {
      const Notifications = await import('expo-notifications');
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch {
      return false;
    }
  }

  async scheduleSlotReminder(opts: NotificationScheduleOptions): Promise<string | null> {
    const granted = await this.checkPermissionStatus();
    if (!granted) return null;

    if (Platform.OS === 'web') {
      // For web, if permitted, we log or trigger local timer
      return `web-notif-${opts.id}`;
    }

    try {
      const Notifications = await import('expo-notifications');
      const [year, month, day] = opts.date.split('-').map(Number);
      const [hours, minutes] = opts.slotStartTime.split(':').map(Number);

      const triggerDate = new Date(year, month - 1, day, hours, minutes);
      triggerDate.setMinutes(triggerDate.getMinutes() - opts.triggerMinutesBefore);

      if (triggerDate.getTime() <= Date.now()) {
        return null; // Time is already in the past
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: opts.title,
          body: opts.body,
          data: opts.data || {},
          sound: true,
          categoryIdentifier: 'TIMEWISE_SLOT_REMINDER',
        },
        trigger: triggerDate,
      });

      return id;
    } catch (e) {
      console.warn('Failed to schedule notification:', e);
      return null;
    }
  }

  async cancelReminder(notificationId: string): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
      const Notifications = await import('expo-notifications');
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (e) {
      console.warn('Failed to cancel notification:', e);
    }
  }

  async cancelAllReminders(): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
      const Notifications = await import('expo-notifications');
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (e) {
      console.warn('Failed to cancel all notifications:', e);
    }
  }
}

export const notificationService = new NotificationService();
