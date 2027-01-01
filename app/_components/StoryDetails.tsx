"use client"

import { useRef, type ReactNode } from "react"
import { track } from "@/lib/track"

/** A story that opens in place. Sends story_open the first time it's opened on a page view. */
export function StoryDetails({ desk, position, children }: { desk: string; position: number; children: ReactNode }) {
  const sent = useRef(false)
  return (
    <details
      onToggle={(e) => {
        if (!e.currentTarget.open || sent.current) return
        sent.current = true
        track("story_open", { desk, position: String(position) })
      }}
    >
      {children}
    </details>
  )
}
