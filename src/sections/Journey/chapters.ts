/** Scroll order of the trip. It starts at Earth and lands back on it at night. */
export const chapters = ['earth', 'moon', 'mars', 'jupiter', 'saturn', 'home'] as const
export type ChapterName = (typeof chapters)[number]
