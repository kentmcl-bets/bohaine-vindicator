import type { LedgerAxis, LedgerModel } from "@/lib/content-core"
import { defaultSelection, radarAxes, radarRadii } from "@/lib/ledger"

const COLORS = ["#a3231f", "#1d4f91", "#0f766e"]
const ANCHOR = ["middle", "start", "middle", "middle", "end"] as const
const pt = (i: number, r: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
  return [130 + Math.cos(a) * 74 * r, 102 + Math.sin(a) * 74 * r]
}

/** The Ledger's chart at a glance: the same three models /ledger opens with. */
export function MiniRadar({ models, axes }: { models: LedgerModel[]; axes: LedgerAxis[] }) {
  const ax = radarAxes(axes)
  const radii = radarRadii(models, ax)
  const picks = defaultSelection(models).map((s) => models.find((m) => m.slug === s)!)
  return (
    <>
      <svg viewBox="0 0 260 192" className="mx-auto mt-2 w-full max-w-[22rem]" role="img" aria-label={`Radar chart comparing ${picks.map((m) => m.name).join(", ")}`}>
        {[0.33, 0.66, 1].map((r) => <polygon key={r} points={ax.map((_, i) => pt(i, r).join()).join(" ")} fill="none" stroke={r === 1 ? "var(--border-strong)" : "var(--border)"} />)}
        {ax.map((a, i) => {
          const [x, y] = pt(i, 1.14)
          return <text key={a.key} x={x} y={y + (i === 2 || i === 3 ? 9 : 3)} textAnchor={ANCHOR[i]} fontSize="11" fontWeight="600" fill="var(--text)">{a.label}</text>
        })}
        {picks.map((m, k) => {
          const rs = radii[m.slug]
          const ps = rs.map((r, i) => pt(i, r ?? 0))
          return (
            <g key={m.slug} stroke={COLORS[k]} strokeWidth="1.75" strokeLinecap="round">
              <polygon points={ps.map((p) => p.join()).join(" ")} fill={COLORS[k]} fillOpacity="0.08" stroke="none" />
              {ps.map((p, i) => {
                const j = (i + 1) % ps.length
                return <line key={i} x1={p[0]} y1={p[1]} x2={ps[j][0]} y2={ps[j][1]} strokeDasharray={rs[i] === null || rs[j] === null ? "3 4" : undefined} />
              })}
            </g>
          )
        })}
      </svg>
      <ul className="mt-2 text-sm font-medium">
        {picks.map((m, k) => (
          <li key={m.slug} className="flex items-center gap-2 border-b border-[var(--border)] py-2">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COLORS[k] }} />
            {m.name}
          </li>
        ))}
      </ul>
    </>
  )
}
