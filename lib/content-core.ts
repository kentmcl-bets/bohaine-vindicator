/**
 * Content parsing + validation, with no Next/alias imports so scripts/validate.ts can run it under plain Node.
 * Content loader for editions, the catalog and Builders of Bohaine. Reads JSON from /content at build time (server only) and
 * validates every file: bad data throws and fails the build, so a broken edition never ships.
 * The JSON format is a contract with the edition-writing job: see content/README.md.
 */
import fs from "node:fs"
import path from "node:path"

/** Every item runs on exactly one desk. Order here is the order desks appear on the site. */
export const DESKS = ["apps", "agents", "workbench", "models"] as const
export type Desk = (typeof DESKS)[number]
export const DESK_LABEL: Record<Desk, string> = {
  apps: "App Builders",
  agents: "The Agents' Desk",
  workbench: "The Workbench",
  models: "Models",
}
export const DESK_DESCRIPTION: Record<Desk, string> = {
  apps:
    "No-code and vibe-coding app builders: Lovable, Bolt, Replit, Claude and ChatGPT artifacts and the rest of the tools that turn a description into a working app. What they can build now, what it costs, and where they still fall over.",
  agents:
    "Agents, MCP, automations and assistants that act on your behalf. The desk for anything that does the work rather than talks about it: new connectors, longer-running tasks, and the plain ways to hand a job to an AI and trust what comes back.",
  workbench:
    "For people who still read the code and use AI to go faster: Claude Code, Cursor, Codex and the AI features landing in editors and terminals. New capabilities, better workflows, and the changes worth adopting this week.",
  models:
    "Model releases, pricing, rate limits and lab moves, judged by one question: does it change what a builder can do or what it costs? Benchmarks only make the page when they show up in the work.",
}

export const BUILDER_STATUSES = ["live", "beta"] as const
export type BuilderStatus = (typeof BUILDER_STATUSES)[number]

export const KINDS = ["model", "tool", "lab", "technique"] as const
export type Kind = (typeof KINDS)[number]
export const KIND_LABEL: Record<Kind, string> = {
  model: "Models",
  tool: "Tools",
  lab: "Labs",
  technique: "Techniques",
}

export const MAX_ITEMS = 6

export type Item = {
  slug: string
  desk: Desk
  title: string
  body: string
  why: string
  source_url: string
  source_name: string
  catalog: string[]
}

export type Edition = {
  date: string
  number: number
  headline: string
  dek: string
  sample: boolean
  items: Item[]
}

export type CatalogEntry = {
  slug: string
  name: string
  kind: Kind
  one_liner: string
  url: string
}

export type Mention = { edition: Edition; item: Item }

/** Builders of Bohaine: a spotlight on something a person built by directing AI. */
export type Builder = {
  slug: string
  name: string
  url: string
  one_liner: string
  story: string
  built_with: string[]
  audience: string
  status: BuilderStatus
  from_publisher: boolean
  featured: string
  sample: boolean
}

let ROOT = path.join(process.cwd(), "content")
export function setContentRoot(dir: string) {
  ROOT = dir
}
const DATE = /^\d{4}-\d{2}-\d{2}$/
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/
const HTTP = /^https?:\/\/\S+$/

function readJsonDir(dir: string): { file: string; data: unknown }[] {
  const full = path.join(ROOT, dir)
  if (!fs.existsSync(full)) return []
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      const raw = fs.readFileSync(path.join(full, file), "utf8")
      try {
        return { file: `${dir}/${file}`, data: JSON.parse(raw) as unknown }
      } catch (e) {
        throw new Error(`content/${dir}/${file}: invalid JSON (${(e as Error).message})`)
      }
    })
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v)

function str(o: Obj, key: string, where: string, errors: string[], re?: RegExp): string {
  const v = o[key]
  if (typeof v !== "string" || v.trim() === "") {
    errors.push(`${where}: "${key}" must be a non-empty string`)
    return ""
  }
  if (re && !re.test(v)) errors.push(`${where}: "${key}" has a bad format (${JSON.stringify(v)})`)
  return v
}

function validDate(d: string): boolean {
  if (!DATE.test(d)) return false
  const t = new Date(`${d}T00:00:00Z`)
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d
}

export function parseCatalog(errors: string[]): CatalogEntry[] {
  const out: CatalogEntry[] = []
  for (const { file, data } of readJsonDir("catalog")) {
    const where = `content/${file}`
    if (!isObj(data)) {
      errors.push(`${where}: must be a JSON object`)
      continue
    }
    const slug = str(data, "slug", where, errors, SLUG)
    if (slug && `catalog/${slug}.json` !== file) errors.push(`${where}: slug "${slug}" must match the file name`)
    const kind = str(data, "kind", where, errors) as Kind
    if (kind && !KINDS.includes(kind)) errors.push(`${where}: kind "${kind}" must be one of ${KINDS.join(", ")}`)
    out.push({
      slug,
      kind,
      name: str(data, "name", where, errors),
      one_liner: str(data, "one_liner", where, errors),
      url: str(data, "url", where, errors, HTTP),
    })
  }
  return out
}

export function parseEditions(catalogSlugs: Set<string>, errors: string[]): Edition[] {
  const out: Edition[] = []
  const seenDates = new Map<string, string>()
  const seenNumbers = new Map<number, string>()
  for (const { file, data } of readJsonDir("editions")) {
    const where = `content/${file}`
    if (!isObj(data)) {
      errors.push(`${where}: must be a JSON object`)
      continue
    }
    const date = str(data, "date", where, errors)
    if (date && !validDate(date)) errors.push(`${where}: date "${date}" must be a real YYYY-MM-DD date`)
    if (date && `editions/${date}.json` !== file) errors.push(`${where}: date "${date}" must match the file name`)
    if (date && seenDates.has(date)) errors.push(`${where}: duplicate date ${date} (also in ${seenDates.get(date)})`)
    seenDates.set(date, where)

    const number = data.number
    if (typeof number !== "number" || !Number.isInteger(number) || number < 1) {
      errors.push(`${where}: "number" must be a positive integer`)
    } else {
      if (seenNumbers.has(number)) errors.push(`${where}: duplicate edition number ${number} (also in ${seenNumbers.get(number)})`)
      seenNumbers.set(number, where)
    }
    if (data.sample !== undefined && typeof data.sample !== "boolean") errors.push(`${where}: "sample" must be true/false if set`)

    const items: Item[] = []
    if (!Array.isArray(data.items) || data.items.length === 0) {
      errors.push(`${where}: "items" must be a non-empty array`)
    } else {
      if (data.items.length > MAX_ITEMS) errors.push(`${where}: at most ${MAX_ITEMS} items (has ${data.items.length})`)
      const slugs = new Set<string>()
      data.items.forEach((it: unknown, i: number) => {
        const w = `${where} items[${i}]`
        if (!isObj(it)) {
          errors.push(`${w}: must be an object`)
          return
        }
        const slug = str(it, "slug", w, errors, SLUG)
        if (slugs.has(slug)) errors.push(`${w}: duplicate item slug "${slug}"`)
        slugs.add(slug)
        if (it.section !== undefined) errors.push(`${w}: "section" was replaced by "desk" (one of ${DESKS.join(", ")})`)
        const desk = str(it, "desk", w, errors) as Desk
        if (desk && !DESKS.includes(desk)) errors.push(`${w}: desk "${desk}" must be one of ${DESKS.join(", ")}`)
        const catalog = it.catalog
        let cats: string[] = []
        if (!Array.isArray(catalog) || catalog.some((c) => typeof c !== "string")) {
          errors.push(`${w}: "catalog" must be an array of catalog slugs (may be empty)`)
        } else {
          cats = catalog as string[]
          for (const c of cats) if (!catalogSlugs.has(c)) errors.push(`${w}: unknown catalog slug "${c}" (add content/catalog/${c}.json)`)
        }
        items.push({
          slug,
          desk,
          title: str(it, "title", w, errors),
          body: str(it, "body", w, errors),
          why: str(it, "why", w, errors),
          source_url: str(it, "source_url", w, errors, HTTP),
          source_name: str(it, "source_name", w, errors),
          catalog: cats,
        })
      })
    }
    out.push({
      date,
      number: typeof number === "number" ? number : 0,
      headline: str(data, "headline", where, errors),
      dek: str(data, "dek", where, errors),
      sample: data.sample === true,
      items,
    })
  }
  return out
}

export function parseBuilders(catalogSlugs: Set<string>, errors: string[]): Builder[] {
  const out: Builder[] = []
  for (const { file, data } of readJsonDir("builders")) {
    const where = `content/${file}`
    if (!isObj(data)) {
      errors.push(`${where}: must be a JSON object`)
      continue
    }
    const slug = str(data, "slug", where, errors, SLUG)
    if (slug && `builders/${slug}.json` !== file) errors.push(`${where}: slug "${slug}" must match the file name`)
    const status = str(data, "status", where, errors) as BuilderStatus
    if (status && !BUILDER_STATUSES.includes(status)) errors.push(`${where}: status "${status}" must be one of ${BUILDER_STATUSES.join(", ")}`)
    const featured = str(data, "featured", where, errors)
    if (featured && !validDate(featured)) errors.push(`${where}: featured "${featured}" must be a real YYYY-MM-DD date`)
    if (typeof data.from_publisher !== "boolean") errors.push(`${where}: "from_publisher" must be true or false`)
    if (data.sample !== undefined && typeof data.sample !== "boolean") errors.push(`${where}: "sample" must be true/false if set`)
    let built: string[] = []
    const bw = data.built_with
    if (!Array.isArray(bw) || bw.some((c) => typeof c !== "string")) {
      errors.push(`${where}: "built_with" must be an array of catalog slugs (may be empty)`)
    } else {
      built = bw as string[]
      for (const c of built) if (!catalogSlugs.has(c)) errors.push(`${where}: unknown catalog slug "${c}" in built_with (add content/catalog/${c}.json)`)
      if (new Set(built).size !== built.length) errors.push(`${where}: "built_with" lists the same slug twice`)
    }
    out.push({
      slug,
      name: str(data, "name", where, errors),
      url: str(data, "url", where, errors, HTTP),
      one_liner: str(data, "one_liner", where, errors),
      story: str(data, "story", where, errors),
      built_with: built,
      audience: str(data, "audience", where, errors),
      status,
      from_publisher: data.from_publisher === true,
      featured,
      sample: data.sample === true,
    })
  }
  return out
}

/** Parse and validate everything; returns errors instead of throwing. */
export type Correction = { date: string; edition: string; item?: string; note: string }

/** content/corrections.json: an array of {date, edition, item?, note}, newest last or first (sorted on read). */
export function parseCorrections(editionDates: Set<string>, errors: string[]): Correction[] {
  const file = path.join(ROOT, "corrections.json")
  if (!fs.existsSync(file)) return []
  let data: unknown
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"))
  } catch (e) {
    errors.push(`content/corrections.json: invalid JSON (${(e as Error).message})`)
    return []
  }
  if (!Array.isArray(data)) {
    errors.push("content/corrections.json: must be an array")
    return []
  }
  const out: Correction[] = []
  data.forEach((c: unknown, i: number) => {
    const w = `content/corrections.json [${i}]`
    if (!isObj(c)) {
      errors.push(`${w}: must be an object`)
      return
    }
    const date = str(c, "date", w, errors)
    if (date && !validDate(date)) errors.push(`${w}: date "${date}" must be a real YYYY-MM-DD date`)
    const edition = str(c, "edition", w, errors)
    if (edition && !editionDates.has(edition)) errors.push(`${w}: edition "${edition}" has no edition file`)
    const item = c.item
    if (item !== undefined && (typeof item !== "string" || !SLUG.test(item))) errors.push(`${w}: "item" must be an item slug if set`)
    out.push({ date, edition, note: str(c, "note", w, errors), ...(typeof item === "string" ? { item } : {}) })
  })
  return out.sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function parseAll(): { editions: Edition[]; catalog: CatalogEntry[]; builders: Builder[]; corrections: Correction[]; errors: string[] } {
  const errors: string[] = []
  const catalog = parseCatalog(errors)
  const slugs = new Set(catalog.map((c) => c.slug))
  const editions = parseEditions(slugs, errors)
  const builders = parseBuilders(slugs, errors)
  const corrections = parseCorrections(new Set(editions.map((e) => e.date)), errors)
  return { editions, catalog, builders, corrections, errors }
}
