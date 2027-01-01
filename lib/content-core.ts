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
export const MAX_DATES = 4
export const MAX_SAID = 200
export const MAX_MEANT = 140
export const MAX_PHOTOS = 6
export const MAX_WHAT = 260
export const MAX_PHOTO_KB = 500

/** A public-domain archive photo, stored in public/photos. Width and height are read from the file. */
export type Photo = { file: string; alt: string; caption: string; credit: string; page: string; width: number; height: number }

/** A small chart drawn from numbers or dates in the story's source. */
export type Figure =
  | { kind: "bars"; title: string; rows: { label: string; value: number; display: string }[] }
  | { kind: "timeline"; title?: string; points: { date: string; label: string }[] }

/** News that came in after the story ran. Shown on the story everywhere it appears. */
export type StoryUpdate = { date: string; text: string; source_url: string }

export type Item = {
  slug: string
  desk: Desk
  title: string
  body: string
  /** What happened, in plain words, for the front page. Falls back to nothing. */
  what?: string
  /** The upshot: what it comes to for a builder. */
  why: string
  /** Editor's rank, 1-5. Decides how long the story holds the front page. */
  weight: number
  figure?: Figure
  update?: StoryUpdate
  source_url: string
  source_name: string
  catalog: string[]
  image?: Photo
}

/** A deadline or switch-over a builder should note, taken from one of the edition's stories. */
export type KeepDate = { date: string; label: string; item: string }

/** One verbatim line of corporate-speak and what it means in plain English. */
export type FinePrint = { said: string; meant: string; who?: string; source_url: string; source_name: string }

export type Edition = {
  date: string
  number: number
  headline: string
  dek: string
  sample: boolean
  items: Item[]
  dates: KeepDate[]
  fine_print?: FinePrint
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
  /** Screenshot of the top of the project's own home page, in public/builders. */
  image?: BuilderImage
}
export type BuilderImage = { file: string; alt: string; width: number; height: number }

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

/** Pixel size from a JPEG's frame header, or null if the file isn't a readable JPEG. */
function jpegSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null
  let i = 2
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null
    const marker = buf[i + 1]
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) }
    }
    i += 2 + buf.readUInt16BE(i + 2)
  }
  return null
}

function parseFigure(v: unknown, where: string, errors: string[]): Figure | undefined {
  if (v === undefined) return undefined
  if (!isObj(v)) {
    errors.push(`${where}: must be an object`)
    return undefined
  }
  const list = (v.kind === "bars" ? v.rows : v.points) as unknown
  if ((v.kind !== "bars" && v.kind !== "timeline") || !Array.isArray(list) || list.length < 2 || list.length > 4 || !list.every(isObj)) {
    errors.push(`${where}: needs kind "bars" with 2-4 rows, or kind "timeline" with 2-4 points`)
    return undefined
  }
  const label = (r: Obj, i: number) => {
    const s = str(r, "label", `${where}[${i}]`, errors)
    if (s.length > 24) errors.push(`${where}[${i}]: "label" must be 24 characters or fewer`)
    return s
  }
  if (v.kind === "bars") {
    const rows = list.map((r: Obj, i) => {
      if (typeof r.value !== "number" || !(r.value >= 0)) errors.push(`${where}[${i}]: "value" must be a number, 0 or more`)
      return { label: label(r, i), value: Number(r.value), display: str(r, "display", `${where}[${i}]`, errors) }
    })
    if (!rows.some((r) => r.value > 0)) errors.push(`${where}: at least one value must be above 0`)
    return { kind: "bars", title: str(v, "title", where, errors), rows }
  }
  const points = list.map((r: Obj, i) => {
    const date = str(r, "date", `${where}[${i}]`, errors)
    if (date && !validDate(date)) errors.push(`${where}[${i}]: date "${date}" must be a real YYYY-MM-DD date`)
    return { date, label: label(r, i) }
  })
  if (points.some((p, i) => i > 0 && p.date <= points[i - 1].date)) errors.push(`${where}: points must run in date order`)
  return { kind: "timeline", points, ...(v.title === undefined ? {} : { title: str(v, "title", where, errors) }) }
}

function parseUpdate(v: unknown, where: string, errors: string[]): StoryUpdate | undefined {
  if (v === undefined) return undefined
  if (!isObj(v)) {
    errors.push(`${where}: must be an object {date, text, source_url}`)
    return undefined
  }
  const date = str(v, "date", where, errors)
  if (date && !validDate(date)) errors.push(`${where}: date "${date}" must be a real YYYY-MM-DD date`)
  return { date, text: str(v, "text", where, errors), source_url: str(v, "source_url", where, errors, HTTP) }
}

/** Reader votes, boiled down to a nudge per story: content/votes.json, written by scripts/votes.py. */
export type Boost = { boost: number; hot: boolean }
export function parseVotes(errors: string[]): Record<string, Boost> {
  const file = path.join(ROOT, "votes.json")
  if (!fs.existsSync(file)) return {}
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as unknown
  const out: Record<string, Boost> = {}
  if (!isObj(data)) {
    errors.push("content/votes.json: must be a JSON object")
    return out
  }
  for (const [k, v] of Object.entries(data)) {
    if (!isObj(v) || typeof v.boost !== "number" || Math.abs(v.boost) > 1.5 || typeof v.hot !== "boolean") errors.push(`content/votes.json: "${k}" must be {boost (-1.5 to 1.5), hot}`)
    else out[k] = { boost: v.boost, hot: v.hot }
  }
  return out
}

function parsePhoto(v: unknown, where: string, errors: string[]): Photo | undefined {
  if (v === undefined) return undefined
  if (!isObj(v)) {
    errors.push(`${where}: must be an object {file, alt, caption, credit, page}`)
    return undefined
  }
  const file = str(v, "file", where, errors, /^[a-z0-9][a-z0-9-]*\.jpg$/)
  const photo = {
    file,
    alt: str(v, "alt", where, errors),
    caption: str(v, "caption", where, errors),
    credit: str(v, "credit", where, errors),
    page: str(v, "page", where, errors, HTTP),
  }
  const full = path.join(ROOT, "..", "public", "photos", file)
  if (!file || !fs.existsSync(full)) {
    errors.push(`${where}: public/photos/${file} is missing`)
    return undefined
  }
  const buf = fs.readFileSync(full)
  if (buf.length > MAX_PHOTO_KB * 1024) errors.push(`${where}: public/photos/${file} is over ${MAX_PHOTO_KB} KB`)
  const size = jpegSize(buf)
  if (!size) {
    errors.push(`${where}: public/photos/${file} is not a readable JPEG`)
    return undefined
  }
  return { ...photo, ...size }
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
        if (it.what !== undefined && typeof it.what === "string" && it.what.length > MAX_WHAT) errors.push(`${w}: "what" must be ${MAX_WHAT} characters or fewer (has ${it.what.length})`)
        if (it.weight !== undefined && !(Number.isInteger(it.weight) && (it.weight as number) >= 1 && (it.weight as number) <= 5)) errors.push(`${w}: "weight" must be a whole number from 1 to 5`)
        items.push({
          slug,
          desk,
          title: str(it, "title", w, errors),
          body: str(it, "body", w, errors),
          ...(it.what === undefined ? {} : { what: str(it, "what", w, errors) }),
          why: str(it, "why", w, errors),
          weight: typeof it.weight === "number" ? it.weight : i === 0 ? 4 : 2,
          figure: parseFigure(it.figure, `${w} figure`, errors),
          update: parseUpdate(it.update, `${w} update`, errors),
          source_url: str(it, "source_url", w, errors, HTTP),
          source_name: str(it, "source_name", w, errors),
          catalog: cats,
          image: parsePhoto(it.image, `${w} image`, errors),
        })
      })
      const photos = items.filter((it) => it.image).length
      if (photos > MAX_PHOTOS) errors.push(`${where}: at most ${MAX_PHOTOS} photos (has ${photos})`)
    }
    const dates: KeepDate[] = []
    if (data.dates !== undefined) {
      if (!Array.isArray(data.dates)) errors.push(`${where}: "dates" must be an array if set`)
      else {
        if (data.dates.length > MAX_DATES) errors.push(`${where}: at most ${MAX_DATES} dates (has ${data.dates.length})`)
        data.dates.forEach((d: unknown, i: number) => {
          const w = `${where} dates[${i}]`
          if (!isObj(d)) {
            errors.push(`${w}: must be an object {date, label, item}`)
            return
          }
          const day = str(d, "date", w, errors)
          if (day && !validDate(day)) errors.push(`${w}: date "${day}" must be a real YYYY-MM-DD date`)
          else if (day && date && day < date) errors.push(`${w}: date "${day}" is before the edition's own date`)
          const label = str(d, "label", w, errors)
          if (label.length > 60) errors.push(`${w}: "label" must be 60 characters or fewer (has ${label.length})`)
          const item = str(d, "item", w, errors, SLUG)
          if (item && !items.some((it) => it.slug === item)) errors.push(`${w}: item "${item}" is not a story in this edition`)
          dates.push({ date: day, label, item })
        })
      }
    }
    let finePrint: FinePrint | undefined
    if (data.fine_print !== undefined) {
      const w = `${where} fine_print`
      if (!isObj(data.fine_print)) errors.push(`${w}: must be an object {said, meant, source_url, source_name}`)
      else {
        const fp = data.fine_print
        finePrint = {
          said: str(fp, "said", w, errors),
          meant: str(fp, "meant", w, errors),
          ...(fp.who === undefined ? {} : { who: str(fp, "who", w, errors) }),
          source_url: str(fp, "source_url", w, errors, HTTP),
          source_name: str(fp, "source_name", w, errors),
        }
        if (finePrint.said.length > MAX_SAID) errors.push(`${w}: "said" must be ${MAX_SAID} characters or fewer (has ${finePrint.said.length})`)
        if (finePrint.meant.length > MAX_MEANT) errors.push(`${w}: "meant" must be ${MAX_MEANT} characters or fewer (has ${finePrint.meant.length})`)
        if (/^["\u201c]|["\u201d]$/.test(finePrint.said.trim())) errors.push(`${w}: "said" must not include its own quotation marks (the page adds them)`)
      }
    }
    out.push({
      date,
      number: typeof number === "number" ? number : 0,
      headline: str(data, "headline", where, errors),
      dek: str(data, "dek", where, errors),
      sample: data.sample === true,
      items,
      dates: dates.sort((a, b) => (a.date < b.date ? -1 : 1)),
      fine_print: finePrint,
    })
  }
  return out
}

function parseBuilderImage(v: unknown, where: string, errors: string[]): BuilderImage | undefined {
  if (v === undefined) return undefined
  if (!isObj(v)) {
    errors.push(`${where}: must be an object {file, alt}`)
    return undefined
  }
  const file = str(v, "file", where, errors, /^[a-z0-9][a-z0-9-]*\.jpg$/)
  const alt = str(v, "alt", where, errors)
  const full = path.join(ROOT, "..", "public", "builders", file)
  if (!file || !fs.existsSync(full)) {
    errors.push(`${where}: public/builders/${file} is missing`)
    return undefined
  }
  const buf = fs.readFileSync(full)
  if (buf.length > MAX_PHOTO_KB * 1024) errors.push(`${where}: public/builders/${file} is over ${MAX_PHOTO_KB} KB`)
  const size = jpegSize(buf)
  if (!size) {
    errors.push(`${where}: public/builders/${file} is not a readable JPEG`)
    return undefined
  }
  return { file, alt, ...size }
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
      image: parseBuilderImage(data.image, `${where} image`, errors),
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

/* ---------- The Ledger: content/ledger/models.json (contract: content/README.md) ---------- */

/** The three lab-reported axes, in radar order. The site derives Value and Context itself. */
export const LEDGER_AXES = ["coding", "agents", "reasoning"] as const
export type LedgerAxisKey = (typeof LEDGER_AXES)[number]
export const LEDGER_TIERS = ["flagship", "fast"] as const
export type LedgerTier = (typeof LEDGER_TIERS)[number]
export const MODALITIES = ["text", "image", "audio", "video", "file"] as const
export type Modality = (typeof MODALITIES)[number]

export type LedgerAxis = { key: LedgerAxisKey; label: string; benchmark: string; benchmark_name: string; unit: string; what: string }
export type LedgerScore = { value: number; source_url: string; source_name: string; setting: string }
export type LedgerModel = {
  slug: string
  name: string
  lab: string
  released: string
  tier: LedgerTier
  open_weights: boolean
  openrouter_id: string | null
  context_tokens: number
  price_in_per_m: number
  price_out_per_m: number
  input_modalities: Modality[]
  tools: boolean
  facts_source_url: string
  facts_as_of: string
  scores: Partial<Record<LedgerAxisKey, LedgerScore>>
}
export type Ledger = { updated: string; axes: LedgerAxis[]; models: LedgerModel[] }

const HTTPS = /^https:\/\/\S+$/

/** Validates parsed models.json against the contract. Pushes every problem to errors; returns null if unusable. */
export function validateLedger(data: unknown, catalog: CatalogEntry[], errors: string[], where = "content/ledger/models.json"): Ledger | null {
  if (!isObj(data)) {
    errors.push(`${where}: must be a JSON object`)
    return null
  }
  const kindOf = new Map(catalog.map((c) => [c.slug, c.kind]))
  const updated = str(data, "updated", where, errors)
  if (updated && !validDate(updated)) errors.push(`${where}: updated "${updated}" must be a real YYYY-MM-DD date`)

  const axes: LedgerAxis[] = []
  if (!Array.isArray(data.axes) || data.axes.length !== LEDGER_AXES.length) {
    errors.push(`${where}: "axes" must be an array of exactly ${LEDGER_AXES.length} axes (${LEDGER_AXES.join(", ")})`)
  } else {
    data.axes.forEach((a: unknown, i: number) => {
      const w = `${where} axes[${i}]`
      if (!isObj(a)) {
        errors.push(`${w}: must be an object`)
        return
      }
      const key = str(a, "key", w, errors) as LedgerAxisKey
      if (typeof a.unit !== "string") errors.push(`${w}: "unit" must be a string (may be empty)`)
      if (key && key !== LEDGER_AXES[i]) errors.push(`${w}: key must be "${LEDGER_AXES[i]}" (axes run ${LEDGER_AXES.join(", ")}, in that order)`)
      axes.push({
        key,
        label: str(a, "label", w, errors),
        benchmark: str(a, "benchmark", w, errors, SLUG),
        benchmark_name: str(a, "benchmark_name", w, errors),
        unit: typeof a.unit === "string" ? a.unit : "",
        what: str(a, "what", w, errors),
      })
    })
  }
  const unitOf = new Map(axes.map((a) => [a.key, a.unit]))

  const models: LedgerModel[] = []
  if (!Array.isArray(data.models) || data.models.length === 0) {
    errors.push(`${where}: "models" must be a non-empty array`)
  } else {
    const seen = new Set<string>()
    data.models.forEach((m: unknown, i: number) => {
      const w = `${where} models[${i}]`
      if (!isObj(m)) {
        errors.push(`${w}: must be an object`)
        return
      }
      const slug = str(m, "slug", w, errors, SLUG)
      if (slug) {
        if (seen.has(slug)) errors.push(`${w}: duplicate model slug "${slug}"`)
        seen.add(slug)
        if (!kindOf.has(slug)) errors.push(`${w}: slug "${slug}" needs a catalog entry (add content/catalog/${slug}.json with kind "model")`)
        else if (kindOf.get(slug) !== "model") errors.push(`${w}: catalog entry "${slug}" must have kind "model" (is "${kindOf.get(slug)}")`)
      }
      const lab = str(m, "lab", w, errors, SLUG)
      if (lab) {
        if (!kindOf.has(lab)) errors.push(`${w}: lab "${lab}" needs a catalog entry (add content/catalog/${lab}.json with kind "lab")`)
        else if (kindOf.get(lab) !== "lab") errors.push(`${w}: lab "${lab}" must be a catalog entry of kind "lab" (is "${kindOf.get(lab)}")`)
      }
      const released = str(m, "released", w, errors)
      if (released && !validDate(released)) errors.push(`${w}: released "${released}" must be a real YYYY-MM-DD date`)
      const factsAsOf = str(m, "facts_as_of", w, errors)
      if (factsAsOf && !validDate(factsAsOf)) errors.push(`${w}: facts_as_of "${factsAsOf}" must be a real YYYY-MM-DD date`)
      const tier = str(m, "tier", w, errors) as LedgerTier
      if (tier && !LEDGER_TIERS.includes(tier)) errors.push(`${w}: tier "${tier}" must be one of ${LEDGER_TIERS.join(", ")}`)
      for (const k of ["open_weights", "tools"]) if (typeof m[k] !== "boolean") errors.push(`${w}: "${k}" must be true or false`)
      const orId = m.openrouter_id
      if (orId !== null && (typeof orId !== "string" || !/^[a-z0-9._~:-]+\/[a-z0-9._~:-]+$/i.test(orId))) {
        errors.push(`${w}: "openrouter_id" must be an OpenRouter id like "lab/model" or null`)
      }
      const ctx = m.context_tokens
      if (typeof ctx !== "number" || !Number.isInteger(ctx) || ctx <= 0) errors.push(`${w}: "context_tokens" must be a positive integer`)
      for (const k of ["price_in_per_m", "price_out_per_m"]) {
        const v = m[k]
        if (typeof v !== "number" || !Number.isFinite(v) || v < 0) errors.push(`${w}: "${k}" must be a number >= 0 (USD per 1M tokens)`)
      }
      let mods: Modality[] = []
      const im = m.input_modalities
      if (!Array.isArray(im) || im.length === 0 || im.some((x) => typeof x !== "string")) {
        errors.push(`${w}: "input_modalities" must be a non-empty array of ${MODALITIES.join(", ")}`)
      } else {
        mods = im as Modality[]
        for (const x of mods) if (!MODALITIES.includes(x)) errors.push(`${w}: unknown input modality "${x}" (use ${MODALITIES.join(", ")})`)
        if (new Set(mods).size !== mods.length) errors.push(`${w}: "input_modalities" lists the same modality twice`)
      }
      const scores: Partial<Record<LedgerAxisKey, LedgerScore>> = {}
      if (!isObj(m.scores)) {
        errors.push(`${w}: "scores" must be an object (may be empty; omit an axis the lab didn't report)`)
      } else {
        for (const [k, s] of Object.entries(m.scores)) {
          const ws = `${w} scores.${k}`
          if (!(LEDGER_AXES as readonly string[]).includes(k)) {
            errors.push(`${ws}: unknown axis (score keys must be among ${LEDGER_AXES.join(", ")})`)
            continue
          }
          if (!isObj(s)) {
            errors.push(`${ws}: must be an object {value, source_url, source_name, setting}`)
            continue
          }
          const v = s.value
          if (typeof v !== "number" || !Number.isFinite(v)) errors.push(`${ws}: "value" must be a number`)
          else if (unitOf.get(k as LedgerAxisKey) === "%" && (v < 0 || v > 100)) errors.push(`${ws}: "value" ${v} must be 0-100 for a % axis`)
          scores[k as LedgerAxisKey] = {
            value: typeof v === "number" ? v : 0,
            source_url: str(s, "source_url", ws, errors, HTTPS),
            source_name: str(s, "source_name", ws, errors),
            setting: str(s, "setting", ws, errors),
          }
        }
      }
      models.push({
        slug,
        name: str(m, "name", w, errors),
        lab,
        released,
        tier,
        open_weights: m.open_weights === true,
        openrouter_id: typeof orId === "string" ? orId : null,
        context_tokens: typeof ctx === "number" ? ctx : 0,
        price_in_per_m: typeof m.price_in_per_m === "number" ? m.price_in_per_m : 0,
        price_out_per_m: typeof m.price_out_per_m === "number" ? m.price_out_per_m : 0,
        input_modalities: mods,
        tools: m.tools === true,
        facts_source_url: str(m, "facts_source_url", w, errors, HTTPS),
        facts_as_of: factsAsOf,
        scores,
      })
    })
  }
  return { updated, axes, models }
}

/** Reads and validates content/ledger/models.json (required: /ledger is built from it). */
export function parseLedger(catalog: CatalogEntry[], errors: string[]): Ledger | null {
  const file = path.join(ROOT, "ledger", "models.json")
  if (!fs.existsSync(file)) {
    errors.push("content/ledger/models.json: missing (the /ledger page is built from it)")
    return null
  }
  let data: unknown
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"))
  } catch (e) {
    errors.push(`content/ledger/models.json: invalid JSON (${(e as Error).message})`)
    return null
  }
  return validateLedger(data, catalog, errors)
}

export function parseAll(): { editions: Edition[]; catalog: CatalogEntry[]; builders: Builder[]; corrections: Correction[]; ledger: Ledger | null; votes: Record<string, Boost>; errors: string[] } {
  const errors: string[] = []
  const catalog = parseCatalog(errors)
  const slugs = new Set(catalog.map((c) => c.slug))
  const editions = parseEditions(slugs, errors)
  const builders = parseBuilders(slugs, errors)
  const corrections = parseCorrections(new Set(editions.map((e) => e.date)), errors)
  const ledger = parseLedger(catalog, errors)
  const votes = parseVotes(errors)
  return { editions, catalog, builders, corrections, ledger, votes, errors }
}
