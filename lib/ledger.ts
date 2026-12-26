/**
 * The Ledger's radar math and formatting. Pure and client-safe: type-only imports from content-core, no fs.
 * Five axes: the three lab-reported scores, then Value and Context, which the site derives from the facts.
 */
import type { LedgerAxis, LedgerAxisKey, LedgerModel } from "./content-core"

export type RadarKey = LedgerAxisKey | "value" | "context"
export type RadarAxis = { key: RadarKey; label: string; caption: string }

/** Shapes never collapse to a dot: the worst model on an axis still sits this far out. */
export const FLOOR = 0.15
export const MAX_SELECTED = 3

/** Blended price per 1M tokens, weighting input 3:1 (typical builder traffic reads more than it writes). */
export function blendedPrice(m: LedgerModel): number {
  return (3 * m.price_in_per_m + m.price_out_per_m) / 4
}

export function radarAxes(axes: LedgerAxis[]): RadarAxis[] {
  return [
    ...axes.map((a) => ({ key: a.key, label: a.label, caption: a.benchmark_name })),
    { key: "value" as const, label: "Value", caption: "Blended price, cheaper is farther out" },
    { key: "context" as const, label: "Context", caption: "Context window" },
  ]
}

/** The raw number an axis is drawn from (undefined = the lab didn't report it). Log axes are logged here. */
function axisInput(m: LedgerModel, key: RadarKey): number | undefined {
  if (key === "value") return -Math.log10(Math.max(blendedPrice(m), 0.001))
  if (key === "context") return Math.log10(m.context_tokens)
  return m.scores[key]?.value
}

/**
 * Radius (0-1) for every model on every axis, min-max normalized across ALL Ledger models, floored at FLOOR.
 * null = not reported (drawn at the center with a dashed edge).
 */
export function radarRadii(models: LedgerModel[], axes: RadarAxis[]): Record<string, (number | null)[]> {
  const ranges = axes.map((a) => {
    const vals = models.map((m) => axisInput(m, a.key)).filter((v): v is number => v !== undefined)
    return { min: Math.min(...vals), max: Math.max(...vals) }
  })
  const out: Record<string, (number | null)[]> = {}
  for (const m of models) {
    out[m.slug] = axes.map((a, i) => {
      const v = axisInput(m, a.key)
      if (v === undefined) return null
      const { min, max } = ranges[i]
      const t = max > min ? (v - min) / (max - min) : 1
      return FLOOR + (1 - FLOOR) * t
    })
  }
  return out
}

/** "$5", "$1.25", "$0.075" */
export function money(n: number): string {
  if (n === 0) return "$0"
  if (Number.isInteger(n)) return `$${n}`
  if (n >= 0.1) return `$${n.toFixed(2)}`
  return `$${n.toFixed(3).replace(/0+$/, "")}`
}

/** 1000000 -> "1M", 1048576 -> "1.05M", 200000 -> "200K", 131072 -> "131K" */
export function tokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`
  return `${Math.round(n / 1000)}K`
}

/** The raw value shown for an axis, e.g. "80.9%", "$2.50 / 1M", "1M tokens"; null when not reported. */
export function rawValue(m: LedgerModel, key: RadarKey, axes: LedgerAxis[]): string | null {
  if (key === "value") return `${money(blendedPrice(m))} / 1M`
  if (key === "context") return `${tokens(m.context_tokens)} tokens`
  const s = m.scores[key]
  if (!s) return null
  const unit = axes.find((a) => a.key === key)?.unit ?? ""
  return `${s.value}${unit}`
}

/**
 * Default comparison: the newest flagship from each of the first three labs, in the order labs first appear
 * in models.json (a lab with no flagship contributes its newest model).
 */
export function defaultSelection(models: LedgerModel[]): string[] {
  const labs: string[] = []
  for (const m of models) if (!labs.includes(m.lab)) labs.push(m.lab)
  return labs.slice(0, MAX_SELECTED).map((lab) => {
    const mine = models.filter((m) => m.lab === lab)
    const pool = mine.some((m) => m.tier === "flagship") ? mine.filter((m) => m.tier === "flagship") : mine
    return [...pool].sort((a, b) => (a.released < b.released ? 1 : -1))[0].slug
  })
}

/** ?m=a,b,c -> known slugs, deduped, at most MAX_SELECTED. Empty = use the default. */
export function parseSelection(raw: string | null, models: LedgerModel[]): string[] {
  if (!raw) return []
  const known = new Set(models.map((m) => m.slug))
  const out: string[] = []
  for (const s of raw.split(",")) if (known.has(s) && !out.includes(s)) out.push(s)
  return out.slice(0, MAX_SELECTED)
}
