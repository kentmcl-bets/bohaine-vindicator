"use client"

import { useRef, type ReactNode } from "react"
import { track } from "@/lib/track"

/** A story that opens in place. Sends story_open the first time it's opened on a page view. */
export function StoryDetails({ id, desk, position, children }: { id: string; desk: string; position: number; children: ReactNode }) {
  const sent = useRef(false)
  return (
    <details
      id={id}
      className="story blk scroll-mt-6"
      style={{ "--o": position + 1 } as React.CSSProperties}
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
