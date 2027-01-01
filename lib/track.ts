/**
 * Funnel events. Names and a few short enum props ONLY: never amounts, ages, or anything a person typed.
 * Every prop is checked against this allow-list before it leaves, so a mistake at a call site drops the
 * prop instead of leaking it. Add each bet's events here; keep the standard four so the weekly scorecard
 * reads every bet the same way:
 *   bet_start     the person began the core action (first input, first click into the tool)
 *   bet_complete  they got the answer / finished the core action  <- the key event
 *   bet_share     they shared or copied a result
 *   bet_return    a return visit 1+ days later (sent once per visit)
 */
import { site } from "@/site.config"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

const DAYS = ["1-7", "8-30", "31+"] as const

/**
 * The Vindicator's events:
 *   bet_start     clicked into an edition, item, catalog entry or builder from a list
 *                 (front page, archive, catalog, a desk page, the Builders of Bohaine list)
 *   story_open    opened a closed story on the front page: which desk and its place in the edition (2-6)
 *   story_vote    tapped the up or down arrow (or took it back); where = edition date/story slug, our own ids
 *   bet_complete  reached the end marker after really scrolling there (once per page view)
 *   bet_share     used the Share button (native share sheet or copy link)
 *   cta_click     RSS link, an outbound source / catalog link, or a builder's "Visit" link
 *   ledger_compare  changed the Ledger's model selection (debounced): how many are picked and which
 *                 Ledger model slugs (our own catalog slugs, sorted, comma-joined; never free text)
 * Never item text, headlines or URLs.
 */
const SCHEMA = {
  bet_start: { where: ["archive", "front", "catalog", "desk", "builder"] },
  story_open: { desk: ["apps", "agents", "workbench", "models"], position: ["1", "2", "3", "4", "5", "6", "7"] },
  story_vote: { how: ["up", "down", "undo_up", "undo_down"], where: /^\d{4}-\d{2}-\d{2}\/[a-z0-9][a-z0-9-]{0,79}$/ },
  bet_complete: { where: ["front", "edition"] },
  bet_share: { how: ["native", "copy"] },
  bet_return: { days_since: DAYS },
  cta_click: { where: ["rss", "source", "builder", "contact", "fine_print"] },
  ledger_compare: { count: ["0", "1", "2", "3"], models: /^[a-z0-9][a-z0-9-]{0,29}(,[a-z0-9][a-z0-9-]{0,29}){0,2}$/ },
} as const satisfies Record<string, Record<string, readonly string[] | RegExp>>

type Rule = readonly string[] | RegExp
export type BetEvent = keyof typeof SCHEMA

export function cleanProps(name: BetEvent, props: Record<string, unknown> = {}): Record<string, string> {
  const allowed = SCHEMA[name] as Record<string, Rule>
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(props)) {
    const rule = allowed[k]
    if (!rule || typeof v !== "string") continue
    if (rule instanceof RegExp ? rule.test(v) : rule.includes(v)) out[k] = v
  }
  return out
}

export function track(name: BetEvent, props?: Record<string, unknown>): void {
  if (typeof window === "undefined" || !window.gtag) return
  try {
    // bet_id rides on every event: GA4 drops custom params set via gtag('set'/'config') on this property
    window.gtag("event", name, { ...cleanProps(name, props), bet_id: site.betId })
  } catch {
    // analytics must never break the site
  }
}

const VISIT_KEY = "bet-last-visit"

/** Sends bet_return with a days-since bucket when the last visit was a day or more ago. */
export function trackReturnVisit(now = Date.now()): void {
  try {
    const last = Number(window.localStorage.getItem(VISIT_KEY))
    window.localStorage.setItem(VISIT_KEY, String(now))
    if (!Number.isFinite(last) || last <= 0) return
    const d = (now - last) / 86_400_000
    if (d < 1) return
    track("bet_return", { days_since: d < 8 ? "1-7" : d < 31 ? "8-30" : "31+" })
  } catch {
    // no storage
  }
}
