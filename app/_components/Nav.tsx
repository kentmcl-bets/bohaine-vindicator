"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

/** Five places at most. Desks and the Catalog are in the footer. */
const NAV = [
  { href: "/", label: "Today" },
  { href: "/ledger", label: "The Ledger" },
  { href: "/builders", label: "Builders" },
  { href: "/editions", label: "Archive" },
  { href: "/about", label: "About" },
]

export function Nav() {
  const path = usePathname()
  return (
    <nav aria-label="Main" className="nav text-sm font-medium text-[var(--muted)]">
      {NAV.map((n) => {
        const on = n.href === "/" ? path === "/" : path === n.href || path.startsWith(`${n.href}/`)
        return (
          <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={on ? "font-semibold text-[var(--text)]" : "hover:text-[var(--text)]"}>
            {n.label}
          </Link>
        )
      })}
    </nav>
  )
}
