export type NotificationAccess = 'unsupported' | 'default' | 'granted' | 'denied'

export type NotificationState = 'unsupported' | 'default' | 'denied' | 'on' | 'off'

export function notificationState(access: NotificationAccess, enabled: boolean): NotificationState {
  if (access !== 'granted') return access
  return enabled ? 'on' : 'off'
}

export function shouldNotify(access: NotificationAccess, enabled: boolean): boolean {
  return notificationState(access, enabled) === 'on'
}
