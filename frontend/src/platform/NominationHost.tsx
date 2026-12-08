import { lazy, Suspense, useCallback, useState } from 'react'
import hostPoster from '../assets/hedgehog-host.webp'
import { SceneBoundary } from '../scene/SceneBoundary'
import { useModelPointer } from '../scene/useModelPointer'

const HostScene = lazy(() => import('../scene/HostScene'))

export function NominationHost({ onAir }: { onAir: boolean }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>(
    'loading',
  )
  const onReady = useCallback(() => setStatus('ready'), [])
  const onUnavailable = useCallback(() => setStatus('unavailable'), [])
  const { pointer, registerRedraw, move, reset } = useModelPointer()

  return (
    <>
      <div
        className="nomination-hero__host"
        data-live={status === 'ready' ? '' : undefined}
        role="img"
        aria-label="Ёж в наушниках за пультом"
        onPointerMove={move}
        onPointerLeave={reset}
        onPointerCancel={reset}
      >
        {status !== 'ready' && (
          <img src={hostPoster} alt="" width="440" height="440" />
        )}
        {status !== 'unavailable' && (
          <SceneBoundary onFailure={onUnavailable}>
            <Suspense fallback={null}>
              <HostScene
                onAir={onAir}
                pointer={pointer}
                registerRedraw={registerRedraw}
                onReady={onReady}
                onUnavailable={onUnavailable}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <span className="visually-hidden" role="status">
        {status === 'unavailable' &&
          '3D недоступно. Показываем статичное оформление.'}
      </span>
    </>
  )
}
