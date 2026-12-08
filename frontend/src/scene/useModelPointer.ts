import { useCallback, useEffect, useRef, type PointerEvent } from 'react'

const cursorMotion = window.matchMedia(
  '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)',
)
const center = { x: 0, y: 0 }

export function useModelPointer(enabled = true) {
  const pointer = useRef(center)
  const redrawRef = useRef<(() => void) | null>(null)
  const registerRedraw = useCallback((redraw: (() => void) | null) => {
    redrawRef.current = redraw
  }, [])

  useEffect(() => {
    function onMotionChange() {
      pointer.current = center
      redrawRef.current?.()
    }

    if (!enabled) {
      onMotionChange()
      return
    }
    cursorMotion.addEventListener('change', onMotionChange)
    return () => cursorMotion.removeEventListener('change', onMotionChange)
  }, [enabled])

  function move(event: PointerEvent<HTMLElement>) {
    if (!enabled || event.pointerType === 'touch' || !cursorMotion.matches)
      return
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect()
    pointer.current = {
      x: (2 * (event.clientX - left)) / width - 1,
      y: (2 * (event.clientY - top)) / height - 1,
    }
    redrawRef.current?.()
  }

  function reset() {
    if (pointer.current === center) return
    pointer.current = center
    redrawRef.current?.()
  }

  return { pointer, registerRedraw, move, reset }
}
