"use client"

import { useEffect, useRef } from "react"
import { track } from "@/lib/track"

/** End-of-edition marker. Fires bet_complete once per page view, when it scrolls into view
 *  after 10 seconds and a real scroll or key press (tall headless browsers see the whole page at once). */
export function EndOfEdition({ where, number }: { where: "front" | "edition"; number: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const inputs = ["wheel", "touchmove", "keydown", "pointerdown"] as const
    let seen = false
    let moved = false
    let waited = false
    let sent = false
    const check = () => {
      if (sent || !seen || !moved || !waited) return
      sent = true
      track("bet_complete", { where })
    }
    const onInput = () => { moved = true; check() }
    const io = new IntersectionObserver((entries) => {
      seen = entries.some((e) => e.isIntersecting)
      check()
    })
    const timer = window.setTimeout(() => { waited = true; check() }, 10_000)
    io.observe(el)
    inputs.forEach((n) => window.addEventListener(n, onInput, { passive: true }))
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      inputs.forEach((n) => window.removeEventListener(n, onInput))
    }
  }, [where])
  return (
    <div ref={ref} className="mt-10 flex items-center gap-4 text-[var(--muted)]">
      <span className="h-px flex-1 bg-[var(--border)]" />
      <span className="smallcaps text-xs">{where === "front" ? "That's the front page" : `End of edition No. ${number}`}</span>
      <span className="h-px flex-1 bg-[var(--border)]" />
    </div>
  )
}
