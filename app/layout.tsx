import type { Metadata } from "next"
import { Geist } from "next/font/google"
import Link from "next/link"
import Script from "next/script"
import { GA_ID, INDEXABLE, IS_PROD, site } from "@/site.config"
import { gaInlineScript } from "@/lib/ga"
import { ReturnVisit } from "./_components/ReturnVisit"
import "./globals.css"

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] })

export const metadata: Metadata = {
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  // Previews and local builds must never get indexed (canonical points at production either way)
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    siteName: site.name,
    type: "website",
    locale: "en_US",
    title: site.name,
    description: site.description,
    url: site.url,
  },
  twitter: { card: "summary_large_image" },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  description: site.description,
}

const analyticsOn = IS_PROD && GA_ID.startsWith("G-")

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {analyticsOn && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <script dangerouslySetInnerHTML={{ __html: gaInlineScript(GA_ID, site.betId) }} />
          </>
        )}
      </head>
      <body className={`${sans.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--border)] py-8 text-sm text-[var(--muted)]">
          <div className="mx-auto max-w-3xl px-6 flex justify-between gap-4">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <Link href="/privacy" className="hover:text-[var(--text)]">Privacy</Link>
          </div>
        </footer>
        {analyticsOn && <ReturnVisit />}
      </body>
    </html>
  )
}
