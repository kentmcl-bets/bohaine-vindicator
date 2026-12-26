/**
 * Content parsing + validation, with no Next/alias imports so scripts/validate.ts can run it under plain Node.
 * Content loader for editions and the catalog. Reads JSON from /content at build time (server only) and
 * validates every file: bad data throws and fails the build, so a broken edition never ships.
 * The JSON format is a contract with the edition-writing job: see content/README.md.
 */
import fs from "node:fs"
import path from "node:path"

export const SECTIONS = ["builders", "tools", "models", "ideas", "industry"] as const
export type Section = (typeof SECTIONS)[number]
export const SECTION_LABEL: Record<Section, string> = {
  builders: "Builders",
  tools: "Tools",
  models: "Models",
  ideas: "Ideas",
  industry: "Industry",
}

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
  section: Section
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
        const section = str(it, "section", w, errors) as Section
        if (section && !SECTIONS.includes(section)) errors.push(`${w}: section "${section}" must be one of ${SECTIONS.join(", ")}`)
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
          section,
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

/** Parse and validate everything; returns errors instead of throwing. */
export function parseAll(): { editions: Edition[]; catalog: CatalogEntry[]; errors: string[] } {
  const errors: string[] = []
  const catalog = parseCatalog(errors)
  const editions = parseEditions(new Set(catalog.map((c) => c.slug)), errors)
  return { editions, catalog, errors }
}
