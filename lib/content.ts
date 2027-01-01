/**
 * Content loader for the site (build time). Parsing and validation live in content-core.ts.
 * The JSON format is a contract with the edition-writing job: see content/README.md.
 */
import { site } from "@/site.config"
import { parseAll, DESK_LABEL, DESK_DESCRIPTION, DESKS, KIND_LABEL, KINDS, MAX_ITEMS } from "./content-core"
import type { Boost, Correction, KeepDate, Edition, CatalogEntry, Item, Mention, Desk, Kind, Builder, BuilderStatus, Ledger, LedgerModel } from "./content-core"

export { DESK_LABEL, DESK_DESCRIPTION, DESKS, KIND_LABEL, KINDS, MAX_ITEMS }
export type { KeepDate, Edition, CatalogEntry, Item, Mention, Desk, Kind, Builder, BuilderStatus, Correction, Ledger, LedgerModel }

type Store = { editions: Edition[]; catalog: CatalogEntry[]; builders: Builder[]; corrections: Correction[]; ledger: Ledger; votes: Record<string, Boost> }
let cache: Store | null = null

function load(): Store {
  if (cache) return cache
  const { editions, catalog, builders, corrections, ledger, votes, errors } = parseAll()
  if (errors.length || !ledger) throw new Error(`Content validation failed:\n  - ${errors.join("\n  - ")}`)
  // Samples exist so the layout can be checked before launch. Once launched they vanish everywhere.
  const visible = editions.filter((e) => !(e.sample && site.launched))
  visible.sort((a, b) => (a.date < b.date ? 1 : -1))
  catalog.sort((a, b) => a.name.localeCompare(b.name))
  const shown = builders.filter((b) => !(b.sample && site.launched))
  shown.sort((a, b) => (a.featured === b.featured ? a.name.localeCompare(b.name) : a.featured < b.featured ? 1 : -1))
  cache = { editions: visible, catalog, builders: shown, corrections, ledger, votes }
  return cache
}

/** Published corrections, newest first. */
export function getCorrections(): Correction[] {
  return load().corrections
}

/** Reader votes as a nudge per story, keyed by edition date/story slug. */
export function getVotes(): Record<string, Boost> {
  return load().votes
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

export type UpcomingDate = KeepDate & { edition: string }

/** Dates still ahead as of an edition, gathered from it and every earlier edition, soonest first. */
export function getUpcomingDates(asOf: string): UpcomingDate[] {
  const out: UpcomingDate[] = []
  for (const e of getEditions()) {
    if (e.date > asOf) continue
    for (const d of e.dates) {
      // The same deadline can be reported twice; the newest edition's wording wins
      if (d.date >= asOf && !out.some((o) => o.date === d.date && o.label === d.label)) out.push({ ...d, edition: e.date })
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1))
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

export function isDesk(s: string): s is Desk {
  return (DESKS as readonly string[]).includes(s)
}

/** Every visible item on a desk, newest edition first (edition order within a day). */
export function getDeskItems(desk: Desk): Mention[] {
  const out: Mention[] = []
  for (const edition of getEditions()) {
    for (const item of edition.items) if (item.desk === desk) out.push({ edition, item })
  }
  return out
}

/** Visible Builders of Bohaine, newest featured first. */
export function getBuilders(): Builder[] {
  return load().builders
}

export function getBuilder(slug: string): Builder | undefined {
  return getBuilders().find((b) => b.slug === slug)
}

/** Visible builders made with a catalog entry. */
export function getBuildersUsing(slug: string): Builder[] {
  return getBuilders().filter((b) => b.built_with.includes(slug))
}

/** The Ledger (content/ledger/models.json), validated. Models keep file order. */
export function getLedger(): Ledger {
  return load().ledger
}

export function getLedgerModel(slug: string): LedgerModel | undefined {
  return getLedger().models.find((m) => m.slug === slug)
}

/**
 * Catalog entries with at least one visible mention, visible builder, or a row in the Ledger (entries with
 * none get no page yet, to avoid thin pages; Ledger rows link to their model's page).
 */
export function getCatalog(): CatalogEntry[] {
  return load().catalog.filter((c) => getMentions(c.slug).length > 0 || getBuildersUsing(c.slug).length > 0 || !!getLedgerModel(c.slug))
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
