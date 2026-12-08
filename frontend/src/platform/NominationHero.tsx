import type { ReactNode } from 'react'
import { NominationHost } from './NominationHost'

export function NominationHero({
  children,
  onAir = false,
}: {
  children: ReactNode
  onAir?: boolean
}) {
  return (
    <section className="nomination-hero" aria-labelledby="nominations-title">
      <div className="nomination-hero__copy">
        <h1 id="nominations-title">Номинации</h1>
        {children}
      </div>
      <NominationHost onAir={onAir} />
    </section>
  )
}
