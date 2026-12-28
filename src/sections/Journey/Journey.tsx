import { type ReactNode, useRef } from 'react'

import { useJourney } from '@/hooks/Journey/useJourney'

/** Fixed planet scene behind the sections. Each `Chapter` inside it is one stop. */
export function Journey({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const state = useJourney(canvasRef, rootRef, veilRef, scrimRef)

  return (
    <div
      ref={rootRef}
      data-journey={state}
      className="group/journey relative isolate overflow-x-clip bg-chapter-earth"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full opacity-0 transition-opacity duration-1000 ease-out-ui group-data-[journey=ready]/journey:opacity-100 motion-reduce:duration-200"
      />
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh opacity-0"
      />
      {children}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-24 bg-chapter-earth mask-linear-[to_bottom,black_60%,transparent] opacity-85"
      />
    </div>
  )
}
