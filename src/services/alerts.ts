import { showNotification, type AppNotification } from './notifications'
import { vibrateAlert } from './haptics'
import { isPageVisible } from './pageVisibility'

export function announce(notification: AppNotification, notify: boolean): void {
  if (isPageVisible()) vibrateAlert()
  else if (notify) void showNotification(notification)
}
