import { lazy, Suspense, useCallback, useState } from 'react'
import { SceneBoundary } from '../scene/SceneBoundary'
import { useModelPointer } from '../scene/useModelPointer'
import { CategoryIcon } from './Media'
import { defaultNominationFrame, type FrameSettings } from './types'
import './nomination-frame.css'

const FrameCanvas = lazy(() => import('../scene/NominationFrameCanvas'))

export function NominationFrame({
  icon,
  frame = defaultNominationFrame,
}: {
  icon: string | null
  frame?: FrameSettings
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>(
    'loading',
  )
  const onReady = useCallback(() => setStatus('ready'), [])
  const onUnavailable = useCallback(() => setStatus('unavailable'), [])
  const { style, follows_cursor } = frame
  const { pointer, registerRedraw, move, reset } = useModelPointer(
    style !== 'none' && follows_cursor,
  )

  return (
    <span
      className="nomination-frame"
      data-frame={style}
      data-live={style !== 'none' && status === 'ready' ? '' : undefined}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      aria-hidden="true"
    >
      <span className="nomination-frame__shell">
        <span className="nomination-frame__glass">
          <CategoryIcon url={icon} />
        </span>
      </span>
      {style !== 'none' && status !== 'unavailable' && (
        <SceneBoundary onFailure={onUnavailable}>
          <Suspense fallback={null}>
            <FrameCanvas
              style={style}
              pointer={pointer}
              registerRedraw={registerRedraw}
              onReady={onReady}
              onUnavailable={onUnavailable}
            />
          </Suspense>
        </SceneBoundary>
      )}
    </span>
  )
}
