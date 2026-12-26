"use client"

import { useMemo, useRef, useState, type MouseEvent } from "react"
import { useSearchParams } from "next/navigation"
import type { LedgerAxis, LedgerModel } from "@/lib/content-core"
import { MAX_SELECTED, parseSelection, radarAxes, radarRadii, rawValue } from "@/lib/ledger"
import { track } from "@/lib/track"
import { ShareButton } from "../_components/ShareButton"

/** One color per selection slot: the site accent, then a burnt orange and a deep teal (all AA on white). */
const COLORS = ["#4338ca", "#c2410c", "#0f766e"]

type Props = { models: LedgerModel[]; axes: LedgerAxis[]; labNames: Record<string, string>; defaults: string[] }

// Geometry in SVG units. Labels are HTML buttons laid over the SVG, positioned in % of this box.
const W = 420
const H = 352
const CX = 210
const CY = 188
const R = 115
const LABEL_R = 160

function angle(i: number, n: number) {
  return -Math.PI / 2 + (i * 2 * Math.PI) / n
}
function pt(i: number, n: number, r: number): [number, number] {
  const a = angle(i, n)
  return [CX + Math.cos(a) * R * r, CY + Math.sin(a) * R * r]
}

/** Slots keep each model's color stable while it stays selected. */
function toSlots(sel: string[]): (string | null)[] {
  return Array.from({ length: MAX_SELECTED }, (_, i) => sel[i] ?? null)
}

/** Reads ?m= on the client (the page itself is static). Rendered inside a Suspense boundary. */
export function LedgerFromUrl(props: Props) {
  const params = useSearchParams()
  const fromUrl = parseSelection(params.get("m"), props.models)
  return <LedgerChart {...props} initial={fromUrl.length ? fromUrl : props.defaults} />
}

export function LedgerChart({ models, axes, labNames, initial }: Props & { initial: string[] }) {
  const rAxes = useMemo(() => radarAxes(axes), [axes])
  const radii = useMemo(() => radarRadii(models, rAxes), [models, rAxes])
  const bySlug = useMemo(() => new Map(models.map((m) => [m.slug, m])), [models])
  const [slots, setSlots] = useState<(string | null)[]>(() => toSlots(initial))
  // Oldest pick first, so a fourth pick knows whom to replace
  const [order, setOrder] = useState<string[]>(initial)
  const [active, setActive] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const picked = slots.flatMap((s, i) => (s ? [{ m: bySlug.get(s)!, color: COLORS[i] }] : []))
  const n = rAxes.length
  const full = order.length >= MAX_SELECTED
  const oldest = full ? bySlug.get(order[0]) : undefined

  function commit(nextSlots: (string | null)[], nextOrder: string[]) {
    setSlots(nextSlots)
    setOrder(nextOrder)
    const list = nextSlots.filter((s): s is string => !!s)
    const url = new URL(window.location.href)
    if (list.length) url.searchParams.set("m", list.join(","))
    else url.searchParams.delete("m")
    // Slugs never need escaping, so keep the commas readable in the shared link
    window.history.replaceState(null, "", `${url.pathname}${url.search.replace(/%2C/gi, ",")}${url.hash}`)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      track("ledger_compare", { count: String(list.length), models: [...list].sort().join(",") })
    }, 1200)
  }

  function toggle(slug: string) {
    const at = slots.indexOf(slug)
    if (at >= 0) {
      const next = [...slots]
      next[at] = null
      commit(next, order.filter((s) => s !== slug))
      return
    }
    const next = [...slots]
    let nextOrder = [...order]
    if (nextOrder.length >= MAX_SELECTED) {
      const drop = nextOrder[0]
      next[next.indexOf(drop)] = slug
      nextOrder = nextOrder.slice(1)
    } else {
      next[next.indexOf(null)] = slug
    }
    commit(next, [...nextOrder, slug])
  }

  /** The axis whose spoke is closest to the pointer (null outside the chart), so the whole radar is a target. */
  function axisAt(e: MouseEvent<SVGSVGElement>): number | null {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W - CX
    const y = ((e.clientY - box.top) / box.height) * H - CY
    if (Math.hypot(x, y) > R * 1.1) return null
    const turn = (Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI)
    return ((Math.round(turn * n) % n) + n) % n
  }

  const sharePath = `/ledger${picked.length ? `?m=${picked.map((p) => p.m.slug).join(",")}` : ""}`

  return (
    <div>
      {/* Picker */}
      <fieldset>
        <legend className="smallcaps text-xs text-[var(--muted)]">Compare up to three</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {models.map((m) => {
            const i = slots.indexOf(m.slug)
            const on = i >= 0
            return (
              <button
                key={m.slug}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(m.slug)}
                style={on ? { borderColor: COLORS[i], color: COLORS[i], boxShadow: `inset 0 0 0 1px ${COLORS[i]}` } : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
                  on ? "bg-[var(--surface)]" : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--body)] hover:border-[var(--text)]"
                }`}
              >
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 rounded-full border"
                  style={on ? { background: COLORS[i], borderColor: COLORS[i] } : { borderColor: "var(--border-strong)" }}
                />
                {m.name}
                <span className="sr-only">, {labNames[m.lab] ?? m.lab}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]" aria-live="polite">
          {full && oldest ? (
            <>Three is the limit. Pick another and it replaces your oldest pick, <strong className="font-semibold text-[var(--text)]">{oldest.name}</strong>.</>
          ) : (
            <>Tap a model to add or remove it. {MAX_SELECTED - order.length} more {MAX_SELECTED - order.length === 1 ? "slot" : "slots"} free.</>
          )}
        </p>
      </fieldset>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        {/* Radar */}
        <div className="relative mx-auto w-full max-w-[34rem]" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full"
            onPointerMove={(e) => e.pointerType === "mouse" && setActive(axisAt(e))}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onClick={(e) => {
              if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return
              const i = axisAt(e)
              setActive(i === active ? null : i)
            }}
            role="img" aria-label={`Radar chart comparing ${picked.map((p) => p.m.name).join(", ") || "no models"} on ${rAxes.map((a) => a.label).join(", ")}`}>
            {[0.25, 0.5, 0.75, 1].map((r) => (
              <polygon
                key={r}
                points={rAxes.map((_, i) => pt(i, n, r).join(",")).join(" ")}
                fill="none"
                stroke={r === 1 ? "var(--border-strong)" : "var(--border)"}
                strokeWidth={1}
              />
            ))}
            {rAxes.map((a, i) => {
              const [x, y] = pt(i, n, 1)
              return <line key={a.key} x1={CX} y1={CY} x2={x} y2={y} stroke={active === i ? "var(--text)" : "var(--border)"} strokeWidth={active === i ? 1.5 : 1} />
            })}
            {picked.map(({ m, color }) => {
              const rs = radii[m.slug]
              const pts = rs.map((r, i) => pt(i, n, r ?? 0))
              return (
                <g key={m.slug}>
                  <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={color} fillOpacity={0.1} stroke="none" />
                  {pts.map((p, i) => {
                    const j = (i + 1) % n
                    const q = pts[j]
                    const dashed = rs[i] === null || rs[j] === null
                    return (
                      <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={2.25} strokeLinecap="round" strokeDasharray={dashed ? "4 5" : undefined} strokeOpacity={dashed ? 0.75 : 1} />
                    )
                  })}
                  {pts.map((p, i) =>
                    rs[i] === null ? null : <circle key={i} cx={p[0]} cy={p[1]} r={active === i ? 5 : 3.5} fill={color} stroke="var(--surface)" strokeWidth={1.5} />,
                  )}
                </g>
              )
            })}
            {picked.length === 0 && (
              <text x={CX} y={CY} textAnchor="middle" dominantBaseline="middle" fontSize={14} fill="var(--muted)">
                Pick a model to draw it
              </text>
            )}
          </svg>

          {/* Axis labels: buttons (tap targets >= 44px) that reveal raw values */}
          {rAxes.map((a, i) => {
            const ang = angle(i, n)
            const x = CX + Math.cos(ang) * LABEL_R
            const y = CY + Math.sin(ang) * LABEL_R
            const side = Math.cos(ang) > 0.3 ? "right" : Math.cos(ang) < -0.3 ? "left" : "center"
            const below = Math.sin(ang) > 0.3
            const on = active === i
            return (
              <div
                key={a.key}
                className="absolute"
                style={{
                  left: `${(x / W) * 100}%`,
                  top: `${(y / H) * 100}%`,
                  transform: "translate(-50%, -50%)",
                  zIndex: on ? 10 : 1,
                }}
              >
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={(e) => {
                    if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return setActive(i)
                    setActive(on ? null : i)
                  }}
                  // Hover previews on a mouse; on touch the tap toggles (pointerenter would fire first and undo it)
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(i)}
                  onBlur={() => setActive(null)}
                  className={`flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-[0.8125rem] font-semibold tracking-tight sm:text-sm ${on ? "text-[var(--accent)]" : "text-[var(--text)]"}`}
                >
                  <span className="border-b border-dotted border-[var(--border-strong)]">{a.label}</span>
                </button>
                {/* Opens away from the center, so it covers as little of the shapes as possible */}
                {on && (
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute w-max max-w-[13rem] rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-left text-xs leading-snug shadow-sm ${
                      below ? "top-full mt-1" : "bottom-full mb-1"
                    } ${side === "right" ? "right-0" : side === "left" ? "left-0" : "left-1/2 -translate-x-1/2"}`}
                  >
                    <p className="text-[var(--muted)]">{a.caption}</p>
                    {picked.length === 0 && <p className="mt-1 text-[var(--muted)]">No models picked.</p>}
                    {picked.map(({ m, color }) => {
                      const v = rawValue(m, a.key, axes)
                      return (
                        <p key={m.slug} className="mt-1 flex items-baseline gap-1.5">
                          <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                          <span className="text-[var(--body)]">{m.name}:</span>
                          <span className={v ? "font-semibold tabular-nums text-[var(--text)]" : "italic text-[var(--muted)]"}>{v ?? "not reported"}</span>
                        </p>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Legend: raw values for the picks */}
        <div>
          <table className="w-full table-fixed border-collapse text-sm">
            <caption className="sr-only">Raw values for the selected models</caption>
            <thead>
              <tr className="border-b border-[var(--text)]">
                <th scope="col" className="w-[30%] pb-2 text-left align-bottom smallcaps text-[0.65rem] text-[var(--muted)]">Axis</th>
                {picked.map(({ m, color }) => (
                  <th key={m.slug} scope="col" className="pb-2 pl-2 text-left align-bottom font-semibold leading-tight" style={{ color }}>
                    <span aria-hidden className="mb-1 block h-1 w-6 rounded-full" style={{ background: color }} />
                    {m.name}
                  </th>
                ))}
                {picked.length === 0 && <th scope="col" className="pb-2 text-left font-normal text-[var(--muted)]">Pick a model above</th>}
              </tr>
            </thead>
            <tbody>
              {rAxes.map((a, i) => (
                <tr key={a.key} className={`border-b border-[var(--border)] ${active === i ? "bg-[color-mix(in_srgb,var(--accent)_6%,transparent)]" : ""}`}>
                  <th scope="row" className="py-2.5 pr-2 text-left align-top font-normal">
                    <span className="block font-semibold text-[var(--text)]">{a.label}</span>
                    <span className="block text-xs leading-snug text-[var(--muted)]">{a.caption}</span>
                  </th>
                  {picked.map(({ m }) => {
                    const v = rawValue(m, a.key, axes)
                    return (
                      <td key={m.slug} className={`py-2.5 pl-2 align-top ${v ? "tabular-nums text-[var(--text)]" : "italic text-[var(--muted)]"}`}>
                        {v ?? "not reported"}
                      </td>
                    )
                  })}
                  {picked.length === 0 && <td />}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
            Farther out is better on every axis. Each axis runs from the weakest to the strongest model in the Ledger; Value and Context use a log scale. A dashed edge
            means the lab didn&apos;t report that score.
          </p>
          <div className="mt-4">
            <ShareButton path={sharePath} title="The Ledger: AI models compared" />
          </div>
        </div>
      </div>
    </div>
  )
}
