/**
 * Escape the Office - Local Push Notifications Engine
 * Uses @capacitor/local-notifications for native Android & iOS
 * Supports daily retention reminders & instant test notification
 */

export class LocalNotificationManager {
  static plugin = null;
  static isInitialized = false;

  static async init() {
    if (typeof window === 'undefined') return;

    if (window.Capacitor && window.Capacitor.isNativePlatform()) {
      try {
        const ln = window.Capacitor?.Plugins?.LocalNotifications;
        if (ln) {
          this.plugin = ln;
          console.log('[LocalNotifications] Native plugin detected.');

          // Register Android notification channel
          await this.plugin.createChannel({
            id: 'office_reminders',
            name: 'Office Shift Reminders',
            description: 'Notifications for daily challenges, coffee machine restocks, and shift rushes.',
            importance: 4, // High importance
            visibility: 1,
            vibration: true
          }).catch(e => console.warn('[LocalNotifications] Channel creation note:', e));

          // Schedule recurring daily reminders if enabled
          if (this.isEnabled()) {
            await this.scheduleDailyReminders();
          }
          this.isInitialized = true;
          return;
        }
      } catch (err) {
        console.warn('[LocalNotifications] Native init error:', err);
      }
    }

    console.log('[LocalNotifications] Running in Web/Preview mode.');
  }

  static isEnabled() {
    return localStorage.getItem('escape_office_notifications_enabled') !== 'false';
  }

  static setEnabled(enabled = true) {
    localStorage.setItem('escape_office_notifications_enabled', enabled ? 'true' : 'false');
    if (enabled) {
      this.scheduleDailyReminders();
    } else if (this.plugin) {
      this.plugin.cancel({ notifications: [{ id: 101 }, { id: 102 }, { id: 103 }] })
        .catch(err => console.warn('[LocalNotifications] Cancel error:', err));
    }
  }

  static async requestPermission() {
    if (this.plugin) {
      try {
        const status = await this.plugin.requestPermissions();
        console.log('[LocalNotifications] Permission status:', status);
        return status.display === 'granted';
      } catch (e) {
        console.warn('[LocalNotifications] Permission request error:', e);
      }
    } else if ('Notification' in window) {
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
    return false;
  }

  /**
   * Schedule 3 daily peak-downtime notifications:
   * 1:00 PM - Breakroom Espresso Machine Restock
   * 5:00 PM - Clock-Out Rush
   * 8:00 PM - Night Shift 2x Coins Overtime
   */
  static async scheduleDailyReminders() {
    if (!this.plugin || !this.isEnabled()) return;

    try {
      const check = await this.plugin.checkPermissions().catch(() => ({ display: 'prompt' }));
      if (check.display !== 'granted') {
        const req = await this.plugin.requestPermissions().catch(() => ({ display: 'denied' }));
        if (req.display !== 'granted') {
          console.log('[LocalNotifications] Notification permission not granted, skipping schedule.');
          return;
        }
      }

      // Clear existing scheduled reminders before re-scheduling
      await this.plugin.cancel({ notifications: [{ id: 101 }, { id: 102 }, { id: 103 }] }).catch(() => {});

      await this.plugin.schedule({
        notifications: [
          {
            id: 101,
            title: "☕ Breakroom Restocked!",
            body: "The breakroom espresso machine is hot! Jump in and beat your daily challenge.",
            channelId: "office_reminders",
            schedule: {
              on: { hour: 13, minute: 0 },
              allowWhileIdle: true
            },
            smallIcon: "ic_launcher",
            iconColor: "#0ea5e9"
          },
          {
            id: 102,
            title: "🕔 5:00 PM Clock-Out Rush!",
            body: "The Boss is distracted in the executive boardroom! Can you sneak out and escape today?",
            channelId: "office_reminders",
            schedule: {
              on: { hour: 17, minute: 0 },
              allowWhileIdle: true
            },
            smallIcon: "ic_launcher",
            iconColor: "#eab308"
          },
          {
            id: 103,
            title: "💼 Night Shift 2x Overtime Bonus!",
            body: "Overtime coins are 2x! Sneak past the night security and climb the leaderboards.",
            channelId: "office_reminders",
            schedule: {
              on: { hour: 20, minute: 0 },
              allowWhileIdle: true
            },
            smallIcon: "ic_launcher",
            iconColor: "#8b5cf6"
          }
        ]
      });
      console.log('[LocalNotifications] Daily retention reminders scheduled successfully (13:00, 17:00, 20:00).');
    } catch (err) {
      console.warn('[LocalNotifications] Schedule error:', err);
    }
  }

  /**
   * Instant Test Notification for Emulator verification (fires in 3 seconds)
   */
  static async scheduleTestNotification(delaySec = 3) {
    console.log(`[LocalNotifications] Scheduling test notification in ${delaySec}s...`);

    if (this.plugin) {
      try {
        await this.requestPermission();
        const fireAt = new Date(Date.now() + delaySec * 1000);
        await this.plugin.schedule({
          notifications: [
            {
              id: 999,
              title: "🚨 Boss Approaching Your Cubicle!",
              body: "Test notification successful! Your Escape the Office shift alerts are active.",
              channelId: "office_reminders",
              schedule: { at: fireAt, allowWhileIdle: true },
              smallIcon: "ic_launcher",
              iconColor: "#ef4444"
            }
          ]
        });
        return { success: true, message: `Notification scheduled! Check your notification bar in ${delaySec}s.` };
      } catch (err) {
        console.warn('[LocalNotifications] Native test error:', err);
      }
    }

    // Web preview fallback
    if ('Notification' in window) {
      const p = await Notification.requestPermission();
      if (p === 'granted') {
        setTimeout(() => {
          new Notification("🚨 Boss Approaching Your Cubicle!", {
            body: "Test notification successful! Your Escape the Office shift alerts are active."
          });
        }, delaySec * 1000);
        return { success: true, message: `Web notification scheduled for ${delaySec}s.` };
      }
    }

    return { success: true, message: `[Simulated] Notification scheduled for ${delaySec}s.` };
  }
}

// Auto-initialize when document is ready
if (typeof window !== 'undefined') {
  window.LocalNotificationManager = LocalNotificationManager;
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => LocalNotificationManager.init());
  } else {
    LocalNotificationManager.init();
  }
}
