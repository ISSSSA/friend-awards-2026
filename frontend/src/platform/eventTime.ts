import type { Phase } from './types'

export const phaseLabel: Record<Phase, string> = {
  draft: 'Готовим премию',
  scheduled: 'Голосование скоро откроется',
  voting: 'Голосование открыто',
  closed: 'Голосование завершилось',
  published: 'Голосование завершилось',
}

export function formatDate(date: string, zone: string) {
  return new Intl.DateTimeFormat('ru', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: zone,
    timeZoneName: 'short',
  }).format(new Date(date))
}
