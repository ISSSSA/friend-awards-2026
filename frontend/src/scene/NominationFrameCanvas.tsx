import { useEffect, useRef, type RefObject } from 'react'
import { MathUtils } from 'three'
import { frameSize, getFrameRenderer, type GlassStyle } from './FrameRenderer'

type Props = {
  style: GlassStyle
  pointer: RefObject<{ x: number; y: number }>
  registerRedraw: (redraw: (() => void) | null) => void
  onReady: () => void
  onUnavailable: () => void
}

export default function NominationFrameCanvas({
  style,
  pointer,
  registerRedraw,
  onReady,
  onUnavailable,
}: Props) {
  const element = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = element.current
    const context = canvas?.getContext('2d')
    const shared = getFrameRenderer()
    if (
      !canvas ||
      !context ||
      !shared ||
      shared.renderer.getContext().isContextLost()
    ) {
      onUnavailable()
      return
    }

    let visible = false
    let ready = false
    let request = 0
    let lastTime = 0
    let pitch = -0.1
    let yaw = -0.14

    function render(time: number) {
      request = 0
      if (!context || !shared) return
      const step = lastTime
        ? Math.min((time - lastTime) / 1000, 1 / 30)
        : 1 / 60
      const targetPitch = -0.1 - pointer.current.y * 0.23
      const targetYaw = -0.14 + pointer.current.x * 0.37
      pitch = MathUtils.damp(pitch, targetPitch, 15, step)
      yaw = MathUtils.damp(yaw, targetYaw, 15, step)
      shared.draw(context, style, pitch, yaw)
      if (!ready) {
        ready = true
        onReady()
      }
      if (Math.abs(pitch - targetPitch) + Math.abs(yaw - targetYaw) > 0.001) {
        lastTime = time
        schedule()
      } else {
        lastTime = 0
      }
    }

    function schedule() {
      if (visible && !request) request = requestAnimationFrame(render)
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) schedule()
      else if (request) {
        cancelAnimationFrame(request)
        request = 0
        lastTime = 0
      }
    })
    visibility.observe(canvas)
    registerRedraw(schedule)
    shared.renderer.domElement.addEventListener(
      'webglcontextlost',
      onUnavailable,
    )

    return () => {
      cancelAnimationFrame(request)
      registerRedraw(null)
      visibility.disconnect()
      shared.renderer.domElement.removeEventListener(
        'webglcontextlost',
        onUnavailable,
      )
    }
  }, [style, pointer, registerRedraw, onReady, onUnavailable])

  return (
    <canvas
      ref={element}
      width={frameSize}
      height={frameSize}
      className="nomination-frame__canvas"
    />
  )
}
