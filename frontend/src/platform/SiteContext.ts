import { createContext, useContext } from 'react'
import type { Season, Session } from './types'
import type { useResource } from './useResource'

type Site = {
  session: ReturnType<typeof useResource<Session>>
  season: ReturnType<typeof useResource<Season>>
}

export const SiteContext = createContext<Site | null>(null)

export function useSite() {
  const site = useContext(SiteContext)
  if (!site) throw new Error('Missing awards context')
  return site
}
