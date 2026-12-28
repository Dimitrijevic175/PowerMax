import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import type { ChapterName } from './chapters'
import { PlanetStage } from './PlanetStage'

interface ChapterProps {
  id: string
  planet: ChapterName
  title: string
  /** Side the planet takes on wide screens. */
  planetSide: 'left' | 'right'
  stageClassName?: string
  children: ReactNode
}

/** One stop of the trip: planet beside the text on desktop, above it on phones. */
export function Chapter({ id, planet, title, planetSide, stageClassName, children }: ChapterProps) {
  const planetLeft = planetSide === 'left'

  return (
    <section
      id={id}
      data-chapter={planet}
      aria-labelledby={`${id}-title`}
      className="mt-[95svh] scroll-mt-[max(0px,calc(42svh-min(36vw,11rem)-5rem))] group-data-[journey=failed]/journey:mt-24 lg:mt-[90svh] lg:scroll-mt-0"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-5 sm:px-8 lg:min-h-svh lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-28">
        <div className={cn('flex justify-center', planetLeft ? 'lg:order-1' : 'lg:order-2')}>
          <PlanetStage
            className={cn('w-[min(72vw,22rem)] lg:w-[min(38vw,68svh)]', stageClassName)}
          />
        </div>
        <div
          data-chapter-text
          className={cn('flex flex-col gap-10', planetLeft ? 'lg:order-2' : 'lg:order-1')}
        >
          <h2
            id={`${id}-title`}
            className="text-4xl leading-[1.05] font-semibold wrap-break-word sm:text-5xl xl:text-6xl"
          >
            {title}
          </h2>
          {children}
        </div>
      </div>
    </section>
  )
}
