"use client"

import { useState } from "react"
import { track } from "@/lib/track"

/** Native share sheet where available (most phones), otherwise copies the link. */
export function ShareButton({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false)
  async function onClick() {
    const url = `${window.location.origin}${path}`
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url })
        track("bet_share", { how: "native" })
      } catch {
        // dismissed the sheet
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      track("bet_share", { how: "copy" })
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt("Copy this link", url)
    }
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-2 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:border-[var(--text)]"
    >
      <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" /><path d="M12 3v13" /><path d="m7 8 5-5 5 5" />
      </svg>
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  )
}
