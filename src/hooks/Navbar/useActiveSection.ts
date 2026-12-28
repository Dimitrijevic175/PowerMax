import { useEffect, useState } from 'react'

/**
 * Id of the last section whose top has passed the middle of the screen, or null above the first.
 * It stays set during the flight to the next planet. `ids` must be in scroll order and stable.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const passed = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) passed.add(target.id)
          else passed.delete(target.id)
        }
        setActive(ids.findLast((id) => passed.has(id)) ?? null)
      },
      // Everything above the middle counts, however far, so instant jumps are not missed.
      { rootMargin: '1000000px 0px -50% 0px' },
    )
    for (const id of ids) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [ids])

  return active
}
