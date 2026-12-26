/** How to follow. RSS today; email later (no third-party embeds). */
export function FollowBlock() {
  return (
    <section aria-labelledby="follow" className="mt-16 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <h2 id="follow" className="smallcaps text-xs text-[var(--accent)]">Follow the Vindicator</h2>
      <p className="mt-3 text-lg font-semibold tracking-tight">Weekdays, when the news earns it. Six stories at most.</p>
      <ul className="mt-5 space-y-3 text-[0.95rem]">
        <li className="flex items-center gap-3">
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--accent)]">
            <path d="M4 11a9 9 0 0 1 9 9" /><path d="M4 4a16 16 0 0 1 16 16" /><circle cx="5" cy="19" r="1" />
          </svg>
          <a href="/feed.xml" data-track="cta_click" data-where="rss" className="link font-medium">RSS feed</a>
          <span className="text-[var(--muted)]">for any feed reader</span>
        </li>
        <li className="flex items-center gap-3 text-[var(--muted)]">
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
          </svg>
          <span>Email edition coming soon</span>
        </li>
      </ul>
    </section>
  )
}
