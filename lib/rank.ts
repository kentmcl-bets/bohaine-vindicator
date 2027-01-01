/**
 * The front page's order. Every story from the last week competes: the editor's weight (1-5), a small lift for
 * today's stories, half a point off per day, and a nudge from reader votes. The biggest story leads until
 * something beats it, so a first-time visitor sees the week's news, not just the morning's.
 */
import type { Boost, Edition, Item } from "./content-core"

export const FRONT_DAYS = 7
export const FRONT_SLOTS = 7
const FRESH = 0.5
const DECAY = 0.5

export type Ranked = { edition: Edition; item: Item; id: string; isLead: boolean; fresh: boolean; hot: boolean; score: number; title: string; dek?: string }

export const storyId = (date: string, slug: string) => `${date}/${slug}`

export function rankStories(editions: Edition[], votes: Record<string, Boost>): { front: Ranked[]; alsoToday: Ranked[] } {
  const latest = editions[0]
  if (!latest) return { front: [], alsoToday: [] }
  const now = Date.parse(latest.date)
  const all: (Ranked & { order: number })[] = []
  for (const edition of editions) {
    const age = (now - Date.parse(edition.date)) / 86_400_000
    if (age > FRONT_DAYS) continue
    edition.items.forEach((item, order) => {
      const id = storyId(edition.date, item.slug)
      const v = votes[id]
      const isLead = order === 0
      all.push({
        edition, item, id, isLead, order, fresh: age === 0, hot: v?.hot ?? false,
        score: item.weight + (age === 0 ? FRESH : 0) - age * DECAY + (v?.boost ?? 0),
        // An edition's headline and dek are written for its lead story
        title: isLead ? edition.headline : item.title,
        dek: isLead ? edition.dek : item.what,
      })
    })
  }
  all.sort((a, b) => b.score - a.score || (a.edition.date < b.edition.date ? 1 : a.edition.date > b.edition.date ? -1 : a.order - b.order))
  return { front: all.slice(0, FRONT_SLOTS), alsoToday: all.slice(FRONT_SLOTS).filter((s) => s.fresh) }
}
