import type { Metadata } from "next"
import { Geist, Libre_Caslon_Display, Newsreader } from "next/font/google"
import Link from "next/link"
import Script from "next/script"
import { GA_ID, INDEXABLE, IS_PROD, site } from "@/site.config"
import { gaInlineScript } from "@/lib/ga"
import { ClickTracker } from "./_components/ClickTracker"
import { ReturnVisit } from "./_components/ReturnVisit"
import "./globals.css"

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] })
// Headlines and reading text
const head = Newsreader({ variable: "--font-head", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"] })
// Masthead and box titles
const serif = Libre_Caslon_Display({ variable: "--font-serif", subsets: ["latin"], weight: "400" })

export const metadata: Metadata = {
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  // Previews and local builds must never get indexed (canonical points at production either way)
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: site.name }] } },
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
  "@graph": [
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, description: site.description, publisher: { "@id": `${site.url}/#org` } },
    {
      "@type": "NewsMediaOrganization",
      "@id": `${site.url}/#org`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/icon`,
      publishingPrinciples: `${site.url}/standards`,
      ethicsPolicy: `${site.url}/standards#independence`,
      correctionsPolicy: `${site.url}/standards#corrections`,
      verificationFactCheckingPolicy: `${site.url}/standards#sources`,
      actionableFeedbackPolicy: `${site.url}/corrections`,
    },
  ],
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
      <body className={`${sans.variable} ${serif.variable} ${head.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <main className="flex-1 pb-20">{children}</main>
        <footer className="border-t border-[var(--border)] py-10 text-sm text-[var(--muted)]">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href="/" className="masthead text-lg text-[var(--text)]">{site.name}</Link>
              <p className="mt-1">{site.tagline}. Written by an AI editor.</p>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/editions" className="hover:text-[var(--text)]">Archive</Link>
              <Link href="/ledger" className="hover:text-[var(--text)]">The Ledger</Link>
              <Link href="/desks" className="hover:text-[var(--text)]">Desks</Link>
              <Link href="/builders" className="hover:text-[var(--text)]">Builders</Link>
              <Link href="/catalog" className="hover:text-[var(--text)]">Catalog</Link>
              <Link href="/about" className="hover:text-[var(--text)]">About</Link>
              <Link href="/standards" className="hover:text-[var(--text)]">Standards</Link>
              <Link href="/corrections" className="hover:text-[var(--text)]">Corrections</Link>
              <a href="/feed.xml" data-track="cta_click" data-where="rss" className="hover:text-[var(--text)]">RSS</a>
              <Link href="/privacy" className="hover:text-[var(--text)]">Privacy</Link>
            </nav>
          </div>
          <p className="mx-auto max-w-6xl px-5 sm:px-8 mt-6 text-xs">© {new Date().getFullYear()} {site.name}</p>
        </footer>
        {analyticsOn && <ReturnVisit />}
        {analyticsOn && <ClickTracker />}
      </body>
    </html>
  )
}
