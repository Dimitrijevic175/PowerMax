import { type RefObject, useEffect, useState } from 'react'

export type JourneyState = 'loading' | 'ready' | 'failed'

/** Loads three.js after first paint and runs the planet scene behind the page. */
export function useJourney(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  rootRef: RefObject<HTMLElement | null>,
  veilRef: RefObject<HTMLElement | null>,
  scrimRef: RefObject<HTMLElement | null>,
) {
  const [state, setState] = useState<JourneyState>('loading')

  useEffect(() => {
    let cancelled = false
    let dispose: (() => void) | undefined

    import('@/sections/Journey/scene')
      .then(({ createJourney }) => {
        if (cancelled || !canvasRef.current || !rootRef.current) return
        if (!veilRef.current || !scrimRef.current) return
        dispose = createJourney({
          canvas: canvasRef.current,
          root: rootRef.current,
          veil: veilRef.current,
          scrim: scrimRef.current,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onReady: () => setState('ready'),
          onFailed: () => setState('failed'),
        })
      })
      .catch(() => {
        // No WebGL or a failed download: the page falls back to flat CSS planets.
        if (!cancelled) setState('failed')
      })

    return () => {
      cancelled = true
      dispose?.()
    }
  }, [canvasRef, rootRef, veilRef, scrimRef])

  return state
}
