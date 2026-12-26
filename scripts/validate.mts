/**
 * Fast content check for the edition job (no Next build): node scripts/validate.mts
 * Exits 1 with the full error list if any edition, catalog, builder or ledger file is bad. Vercel's build runs the same checks.
 */
import { parseAll } from "../lib/content-core.ts"

const { editions, catalog, builders, ledger, errors } = parseAll()
if (errors.length) {
  console.error(`Content validation failed:\n  - ${errors.join("\n  - ")}`)
  process.exit(1)
}
const real = editions.filter((e) => !e.sample).sort((a, b) => (a.date < b.date ? 1 : -1))
console.log(`ok: ${real.length} real editions (latest ${real[0]?.date ?? "none"}, No. ${real[0]?.number ?? "-"}), ${catalog.length} catalog entries, ${builders.filter((b) => !b.sample).length} real builders, ledger ${ledger?.models.length ?? 0} models (updated ${ledger?.updated ?? "-"})`)
