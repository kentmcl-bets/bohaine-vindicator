/**
 * Content loader for the site (build time). Parsing and validation live in content-core.ts.
 * The JSON format is a contract with the edition-writing job: see content/README.md.
 */
import { site } from "@/site.config"
import { parseAll, SECTION_LABEL, KIND_LABEL, SECTIONS, KINDS, MAX_ITEMS } from "./content-core"
import type { Edition, CatalogEntry, Item, Mention, Section, Kind } from "./content-core"

export { SECTION_LABEL, KIND_LABEL, SECTIONS, KINDS, MAX_ITEMS }
export type { Edition, CatalogEntry, Item, Mention, Section, Kind }

type Store = { editions: Edition[]; catalog: CatalogEntry[] }
let cache: Store | null = null

function load(): Store {
  if (cache) return cache
  const { editions, catalog, errors } = parseAll()
  if (errors.length) throw new Error(`Content validation failed:\n  - ${errors.join("\n  - ")}`)
  // Samples exist so the layout can be checked before launch. Once launched they vanish everywhere.
  const visible = editions.filter((e) => !(e.sample && site.launched))
  visible.sort((a, b) => (a.date < b.date ? 1 : -1))
  catalog.sort((a, b) => a.name.localeCompare(b.name))
  cache = { editions: visible, catalog }
  return cache
}

/** Visible editions, newest first. */
export function getEditions(): Edition[] {
  return load().editions
}

export function getLatestEdition(): Edition | undefined {
  return getEditions()[0]
}

export function getEdition(date: string): Edition | undefined {
  return getEditions().find((e) => e.date === date)
}

/** Older and newer neighbours of an edition. */
export function getNeighbours(date: string): { prev?: Edition; next?: Edition } {
  const list = getEditions()
  const i = list.findIndex((e) => e.date === date)
  if (i < 0) return {}
  return { prev: list[i + 1], next: list[i - 1] }
}

/** Every visible mention of a catalog entry, newest first. */
export function getMentions(slug: string): Mention[] {
  const out: Mention[] = []
  for (const edition of getEditions()) {
    for (const item of edition.items) if (item.catalog.includes(slug)) out.push({ edition, item })
  }
  return out
}

/** Catalog entries with at least one visible mention (entries with none get no page yet). */
export function getCatalog(): CatalogEntry[] {
  return load().catalog.filter((c) => getMentions(c.slug).length > 0)
}

export function getCatalogEntry(slug: string): CatalogEntry | undefined {
  return getCatalog().find((c) => c.slug === slug)
}

export function getCatalogEntryAny(slug: string): CatalogEntry | undefined {
  return load().catalog.find((c) => c.slug === slug)
}

/** "Friday, December 25, 2026" (dates are calendar days, so format in UTC to avoid a TZ shift) */
export function formatDate(date: string, style: "long" | "short" = "long"): string {
  const d = new Date(`${date}T00:00:00Z`)
  return d.toLocaleDateString("en-US", {
    timeZone: "UTC",
    ...(style === "long"
      ? { weekday: "long", year: "numeric", month: "long", day: "numeric" }
      : { year: "numeric", month: "short", day: "numeric" }),
  })
}

const ROMAN: [number, string][] = [
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
]
function roman(n: number): string {
  let s = ""
  for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v }
  return s
}

/** Vol. I is the first calendar year of editions, Vol. II the next, and so on. */
export function volumeOf(edition: Edition): string {
  const all = getEditions()
  const firstYear = all.length ? Number(all[all.length - 1].date.slice(0, 4)) : Number(edition.date.slice(0, 4))
  return roman(Math.max(1, Number(edition.date.slice(0, 4)) - firstYear + 1))
}

/** Plain text of a light-markdown body (for RSS and meta descriptions). */
export function plainText(md: string): string {
  return md.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1")
}
