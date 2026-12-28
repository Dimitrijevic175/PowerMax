import { chapters } from './chapters'

export interface ChapterLayout {
  /** Scroll range in which the camera stays with this planet. */
  start: number
  end: number
  /** Planet disc in CSS pixels; `cy` is in document space unless pinned. */
  cx: number
  cy: number
  radius: number
  pinned: boolean
  /** The final planet scrolls away with its section, so the footer stays clear. */
  last: boolean
  /** Phones: text scrolls over the planet between these document positions. */
  text?: { top: number; bottom: number }
}

/** Where pinned planets sit vertically, as a share of the viewport. */
const PIN_WIDE = 0.52
const PIN_NARROW = 0.42
/** Distance above the planet, in viewports, over which it brightens again. */
const CLEAR = 0.06

/**
 * Reads where each section and its (invisible) planet stage sit on the page.
 * Runs on resize only, so scrolling never triggers layout.
 */
export function measureChapters(root: HTMLElement, vh: number): ChapterLayout[] {
  const wide = window.matchMedia('(min-width: 1024px)').matches
  const scroll = window.scrollY
  const result: ChapterLayout[] = []

  for (const name of chapters) {
    const section = root.querySelector<HTMLElement>(`[data-chapter="${name}"]`)
    const stage = section?.querySelector<HTMLElement>('[data-stage]')
    if (!section || !stage) continue
    const box = section.getBoundingClientRect()
    const disc = stage.getBoundingClientRect()
    const radius = disc.width / 2
    const cx = disc.left + radius
    const text = section.querySelector<HTMLElement>('[data-chapter-text]')

    if (!wide && text) {
      // One column: the planet stays put, the text passes over it, and the trip goes on
      // only once the text is gone and the planet is clear again.
      const cy = vh * PIN_NARROW
      const textBox = text.getBoundingClientRect()
      const last = name === 'home'
      const top = textBox.top + scroll
      const bottom = last ? Infinity : textBox.bottom + scroll
      const start = disc.top + scroll + radius - cy
      const end = bottom - (cy - radius - vh * CLEAR)
      result.push({ start, end, cx, cy, radius, pinned: true, last: false, text: { top, bottom } })
      continue
    }

    const start = box.top + scroll - vh * 0.35
    const pinned = wide && name !== 'earth' && name !== 'home'
    result.push({
      start,
      end: Math.max(start + 1, box.bottom + scroll - vh * 0.65),
      cx,
      cy: pinned ? vh * PIN_WIDE : disc.top + scroll + radius,
      radius,
      pinned,
      last: name === 'home',
    })
  }
  return result
}

/** 0 = first planet, 1 = second... with a flat hold while a section is being read. */
export function journeyProgress(layout: ChapterLayout[], scroll: number): number {
  for (let i = 0; i < layout.length; i++) {
    if (scroll <= layout[i].end) {
      if (i === 0 || scroll >= layout[i].start) return i
      const from = layout[i - 1].end
      return i - 1 + (scroll - from) / Math.max(1, layout[i].start - from)
    }
  }
  return layout.length - 1
}

/** 0 = planet in full light, 1 = text is over it. */
export function textCover({ text, cy, radius }: ChapterLayout, scroll: number, vh: number): number {
  if (!text) return 0
  const range = (value: number, from: number, to: number) =>
    Math.min(1, Math.max(0, (value - from) / (to - from)))
  const covered = range(text.top - scroll, cy + radius + vh * 0.1, cy + radius * 0.8)
  const cleared = range(text.bottom - scroll, cy - radius * 0.7, cy - radius - vh * CLEAR)
  return text.bottom === Infinity ? covered : covered * (1 - cleared)
}
