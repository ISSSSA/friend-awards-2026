import { lazy, Suspense, useState } from 'react'
import { SceneBoundary } from './SceneBoundary'
import { useReducedMotion } from './useReducedMotion'
import './viewport-bubbles.css'

const BubbleScene = lazy(() => import('./BubbleScene'))

export function ViewportBubbles() {
  const reduced = useReducedMotion()
  const [unavailable, setUnavailable] = useState(false)

  if (reduced) return null

  return (
    <div className="viewport-bubbles">
      {unavailable ? (
        <span className="visually-hidden" role="status">
          3D-пузырьки недоступны на этом устройстве.
        </span>
      ) : (
        <div className="viewport-bubbles__scene" aria-hidden="true">
          <SceneBoundary onFailure={() => setUnavailable(true)}>
            <Suspense fallback={null}>
              <BubbleScene />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
    </div>
  )
}
