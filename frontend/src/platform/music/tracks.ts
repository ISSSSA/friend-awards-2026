export type Track = {
  title: string
  video: string
  artist: string
  isrc?: string
}

export const tracks: readonly Track[] = [
  {
    title: '1993 Vaporwave',
    video: 'X6an9jZiRkQ',
    artist: 'Random Sound Atlas',
  },
  {
    title: 'Deck the Halls B',
    video: 'RgDCNjUip8s',
    artist: 'Kevin MacLeod',
    isrc: 'USUAN1100368',
  },
  {
    title: 'Local Forecast – Elevator',
    video: 'VZ_-pd9d03c',
    artist: 'Kevin MacLeod',
    isrc: 'USUAN1300012',
  },
  {
    title: 'Monkeys Spinning Monkeys',
    video: 'GQCoV1TarO4',
    artist: 'Kevin MacLeod',
    isrc: 'USUAN1400011',
  },
]

export function youtubeLink(video: string) {
  return `https://www.youtube.com/watch?v=${video}`
}

export const bonusTrackUrl = '/api/music/bonus'
export const bonusShortcut = 'Alt + Shift + J'
