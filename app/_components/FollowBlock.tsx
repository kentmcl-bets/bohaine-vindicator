/** How to follow. RSS today; add email here only once it exists. */
export function FollowBlock() {
  return (
    <section aria-labelledby="follow" className="mt-12 flex flex-col gap-x-8 gap-y-1 border-y border-[var(--text)] py-5 font-sans sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 id="follow" className="masthead text-[1.7rem] leading-tight">Follow the Vindicator</h2>
        <p className="read text-[1.03rem] leading-snug text-[var(--muted)]">Weekdays, when the news earns it. Six stories at most.</p>
      </div>
      <a href="/feed.xml" data-track="cta_click" data-where="rss" className="link inline-block py-2.5 text-sm font-medium">Get the RSS feed</a>
    </section>
  )
}
