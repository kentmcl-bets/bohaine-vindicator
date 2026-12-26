"use client"

import { track } from "@/lib/track"

export function CtaButton({ children, where, href }: { children: React.ReactNode; where: string; href: string }) {
  return (
    <a
      href={href}
      onClick={() => track("cta_click", { where })}
      className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-base font-medium text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
    >
      {children}
    </a>
  )
}
