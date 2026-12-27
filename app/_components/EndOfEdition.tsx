"use client"

import { useEffect, useRef } from "react"
import { track } from "@/lib/track"

/** End-of-edition marker. Fires bet_complete once per page view when it scrolls into view. */
export function EndOfEdition({ where, number }: { where: "front" | "edition"; number: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    let sent = false
    const io = new IntersectionObserver((entries) => {
      if (sent || !entries.some((e) => e.isIntersecting)) return
      sent = true
      track("bet_complete", { where })
      io.disconnect()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [where])
  return (
    <div ref={ref} className="mt-10 flex items-center gap-4 text-[var(--muted)]">
      <span className="h-px flex-1 bg-[var(--border)]" />
      <span className="smallcaps text-xs">End of edition No. {number}</span>
      <span className="h-px flex-1 bg-[var(--border)]" />
    </div>
  )
}
