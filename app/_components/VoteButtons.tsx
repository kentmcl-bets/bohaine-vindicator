"use client"

import { useSyncExternalStore, useState } from "react"
import { track } from "@/lib/track"

type Vote = "up" | "down" | null
const key = (id: string) => `vote:${id}`
const EVENT = "bv-vote"

function read(id: string): Vote {
  try {
    const v = window.localStorage.getItem(key(id))
    return v === "up" || v === "down" ? v : null
  } catch {
    return null
  }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

/** Up or down, one vote per story per browser, no counts shown. The votes nudge the story's place on the front page. */
export function VoteButtons({ id }: { id: string }) {
  const saved = useSyncExternalStore(subscribe, () => read(id), () => null)
  const [note, setNote] = useState("")

  function cast(dir: "up" | "down") {
    const next: Vote = saved === dir ? null : dir
    try {
      if (next) window.localStorage.setItem(key(id), next)
      else window.localStorage.removeItem(key(id))
    } catch {
      return // no storage: a vote we can't remember could be cast forever
    }
    if (saved) track("story_vote", { how: `undo_${saved}`, where: id })
    if (next) track("story_vote", { how: next, where: id })
    setNote(next === "up" ? "Noted. It stays up longer." : next === "down" ? "Noted. It sinks faster." : "")
    window.dispatchEvent(new Event(EVENT))
  }

  return (
    <div className="flex items-center gap-3">
      <div role="group" aria-label="Rate this story" className="vote">
        {(["up", "down"] as const).map((dir) => (
          <button key={dir} type="button" data-dir={dir} aria-pressed={saved === dir} aria-label={dir === "up" ? "Move this story up" : "Move this story down"} onClick={() => cast(dir)}>
            <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" strokeWidth="1.75" strokeLinejoin="round" style={dir === "down" ? { transform: "rotate(180deg)" } : undefined}>
              <path d="M12 3.5 20.5 13H15.5v7.5h-7V13h-5Z" />
            </svg>
          </button>
        ))}
      </div>
      <span aria-live="polite" className="font-sans text-xs leading-snug text-[var(--muted)]">{note}</span>
    </div>
  )
}
