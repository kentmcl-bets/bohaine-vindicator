import Link from "next/link"
import { formatDate, type Builder } from "@/lib/content"

const STATUS_LABEL = { live: "Live", beta: "Beta" } as const

export function StatusPill({ status }: { status: Builder["status"] }) {
  return (
    <span className="inline-block rounded-[2px] border border-[var(--border-strong)] px-1.5 py-px text-[0.7rem] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
      {STATUS_LABEL[status]}
    </span>
  )
}

/** One builder in a list (the /builders index, a catalog entry's "Built with this"). */
export function BuilderCard({ builder, where }: { builder: Builder; where: "builder" | "catalog" }) {
  return (
    <Link href={`/builders/${builder.slug}`} data-track="bet_start" data-where={where} className="group block py-6">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 smallcaps text-[0.7rem] text-[var(--muted)]">
        <span>Featured <time dateTime={builder.featured}>{formatDate(builder.featured, "short")}</time></span>
        <StatusPill status={builder.status} />
      </p>
      <h3 className="mt-2 text-xl sm:text-2xl headline leading-snug group-hover:underline underline-offset-4 decoration-1">{builder.name}</h3>
      <p className="read mt-1.5 text-[1.1rem] text-[var(--body)] leading-snug">{builder.one_liner}</p>
      <p className="mt-1.5 text-[0.95rem] text-[var(--muted)] leading-relaxed">
        <span className="smallcaps text-[0.65rem] mr-1.5">For</span>
        {builder.audience}
      </p>
      {builder.from_publisher && <p className="mt-1.5 text-xs text-[var(--muted)]">From our publisher</p>}
    </Link>
  )
}
