"use client"

import { useEffect } from "react"
import { track, type BetEvent } from "@/lib/track"

const EVENTS: BetEvent[] = ["bet_start", "cta_click"]

/**
 * One delegated click listener so links can stay server-rendered: any element with
 * data-track="bet_start|cta_click" and data-where="<enum>" fires that event. Props still pass
 * through the allow-list in lib/track.ts, so nothing but the enum leaves the page.
 */
export function ClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest?.("[data-track]") as HTMLElement | null
      if (!el) return
      const name = el.dataset.track as BetEvent
      if (!EVENTS.includes(name)) return
      track(name, { where: el.dataset.where })
    }
    document.addEventListener("click", onClick, { capture: true })
    return () => document.removeEventListener("click", onClick, { capture: true })
  }, [])
  return null
}
