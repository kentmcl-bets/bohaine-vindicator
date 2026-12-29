import type { FinePrint } from "@/lib/content-core"

/** One line of corporate-speak, quoted word for word, with the paper's own translation. */
export function FinePrintBox({ fine, wide }: { fine?: FinePrint; wide?: boolean }) {
  if (!fine) return null
  return (
    <section aria-labelledby="fine-print" className="box blk" style={{ "--o": 19 } as React.CSSProperties}>
      <h2 id="fine-print" className="masthead text-[1.7rem] leading-none">The Fine Print</h2>
      <p className="mt-1.5 text-[0.8125rem] leading-snug text-[var(--muted)]">A real quote. The translation is ours.</p>
      <div className={wide ? "md:grid md:grid-cols-2 md:gap-12" : ""}>
        <div>
          <p className="mt-3.5 smallcaps text-[0.7rem] text-[var(--muted)]">They said</p>
          <blockquote className="read mt-1 text-[1.03rem] italic leading-snug text-[var(--body)]">&ldquo;{fine.said}&rdquo;</blockquote>
        </div>
        <div>
          <p className="mt-3.5 smallcaps text-[0.7rem] text-[var(--accent)]">They meant</p>
          <p className="mt-1 text-[1.3rem] leading-tight headline text-balance">{fine.meant}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Source:{" "}
        <a href={fine.source_url} target="_blank" rel="noopener" data-track="cta_click" data-where="fine_print" className="link">
          {fine.source_name}
        </a>
      </p>
    </section>
  )
}
