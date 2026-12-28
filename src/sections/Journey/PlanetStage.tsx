import { cn } from '@/lib/utils'

/**
 * Marks where the planet belongs on the page; the scene draws it there.
 * Shows a flat disc only when WebGL is unavailable or this planet's texture failed (`data-missing`).
 */
export function PlanetStage({ className }: { className?: string }) {
  return (
    <div
      data-stage
      aria-hidden="true"
      className={cn(
        'pointer-events-none aspect-square rounded-full group-data-[journey=failed]/journey:bg-linear-to-br group-data-[journey=failed]/journey:from-foreground/40 group-data-[journey=failed]/journey:to-foreground/5 data-missing:bg-linear-to-br data-missing:from-foreground/40 data-missing:to-foreground/5',
        className,
      )}
    />
  )
}
