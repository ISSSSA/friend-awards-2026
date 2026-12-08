export type BonusTrack = { title: string; version: string }

export const bonusPlaylistUrl = '/api/music/bonus/playlist'
export const bonusShortcut = 'Alt + Shift + J'
export const bonusSequence = [-1, -1, 1, 1] as const
export const bonusSequenceLabel = bonusSequence
  .map((step) => (step === -1 ? '⏮' : '⏭'))
  .join(' ')

export function bonusTrackUrl(version: string) {
  return `/api/music/bonus?v=${encodeURIComponent(version)}`
}
