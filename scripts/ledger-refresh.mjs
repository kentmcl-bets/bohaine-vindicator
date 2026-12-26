/**
 * Refreshes the Ledger's facts from OpenRouter's public model list. Plain Node, no dependencies.
 *   node scripts/ledger-refresh.mjs [file] [--dry-run]      (default file: content/ledger/models.json)
 * Updates price_in_per_m, price_out_per_m, context_tokens, input_modalities, tools and facts_as_of for every model
 * with an openrouter_id, then the top-level updated date. Scores are never touched: they come from the labs' own
 * posts, by hand. OpenRouter's "benchmarks" field is third-party data we can't republish, so it is never read.
 * Any failure exits 1 before writing.
 */
import fs from "node:fs"

const API = "https://openrouter.ai/api/v1/models"
const MODALITIES = ["text", "image", "audio", "video", "file"]

function fail(msg) {
  console.error(`ledger-refresh: ${msg}. Nothing written.`)
  process.exit(1)
}

/** USD per token (string) -> USD per 1M tokens, without float noise. undefined if missing or negative (variable). */
function perMillion(perToken) {
  const n = perToken === null || perToken === "" ? NaN : Number(perToken)
  return Number.isFinite(n) && n >= 0 ? Number((n * 1e6).toFixed(4)) : undefined
}

/** The facts we use from one API entry, and nothing else. Unusable fields are left out and reported. */
function pickFacts(entry) {
  const facts = {}
  const bad = []
  const take = (key, value) => (value === undefined ? bad.push(key) : (facts[key] = value))
  take("price_in_per_m", perMillion(entry.pricing?.prompt))
  take("price_out_per_m", perMillion(entry.pricing?.completion))
  const ctx = entry.context_length
  take("context_tokens", Number.isInteger(ctx) && ctx > 0 ? ctx : undefined)
  const listed = entry.architecture?.input_modalities
  const mods = Array.isArray(listed) ? MODALITIES.filter((m) => listed.includes(m)) : []
  take("input_modalities", mods.length ? mods : undefined)
  const params = entry.supported_parameters
  take("tools", Array.isArray(params) ? params.includes("tools") : undefined)
  return { facts, bad }
}

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const file = args.find((a) => !a.startsWith("--")) ?? "content/ledger/models.json"

let ledger
try {
  ledger = JSON.parse(fs.readFileSync(file, "utf8"))
} catch (e) {
  fail(`can't read ${file} (${e.message})`)
}
if (!Array.isArray(ledger?.models)) fail(`${file} has no "models" array`)

let list
try {
  const res = await fetch(API, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  list = (await res.json()).data
  if (!Array.isArray(list) || list.length === 0) throw new Error("no models in the response")
} catch (e) {
  fail(`OpenRouter fetch failed (${e.message})`)
}

const byId = new Map(list.map((m) => [m.id, m]))
// The paper's calendar day
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
const changes = []
const missing = []
const manual = []
const warnings = []
let matched = 0

for (const m of ledger.models) {
  if (!m.openrouter_id) {
    manual.push(m.slug)
    continue
  }
  const entry = byId.get(m.openrouter_id)
  if (!entry) {
    missing.push(`${m.slug} (${m.openrouter_id})`)
    continue
  }
  matched++
  const { facts, bad } = pickFacts(entry)
  for (const [key, value] of Object.entries(facts)) {
    const same = key === "input_modalities" ? [...(m[key] ?? [])].sort().join() === [...value].sort().join() : m[key] === value
    if (same) continue
    changes.push(`${m.slug}: ${key} ${JSON.stringify(m[key])} -> ${JSON.stringify(value)}`)
    m[key] = value
  }
  // Only claim today's date if every fact was really checked today
  if (bad.length) warnings.push(`${m.slug}: no usable ${bad.join(", ")} from OpenRouter; kept the old value and facts_as_of`)
  else m.facts_as_of = today
}

const section = (title, rows) => rows.length && console.log(`${title}\n${rows.map((r) => `  - ${r}`).join("\n")}`)
console.log(`Checked ${matched} of ${ledger.models.length} models against ${list.length} on OpenRouter (${today}).`)
section(`Changed (${changes.length}):`, changes)
if (!changes.length) console.log("No facts changed.")
section("No longer found on OpenRouter (left as they were):", missing)
section("Not on OpenRouter, check by hand:", manual)
section("Warnings:", warnings)

if (matched === 0) fail("no Ledger model was found on OpenRouter")
ledger.updated = today
if (dryRun) {
  console.log("Dry run: nothing written.")
} else {
  // Write beside the file, then swap, so an interruption can't leave half a file
  fs.writeFileSync(`${file}.tmp`, `${JSON.stringify(ledger, null, 2)}\n`)
  fs.renameSync(`${file}.tmp`, file)
  console.log(`Wrote ${file}.`)
}
