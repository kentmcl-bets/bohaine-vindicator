/**
 * The one file to edit per bet. Everything else (metadata, sitemap, robots, social image, icon,
 * analytics) reads from here.
 */
export const site = {
  /** Short id used in analytics (lowercase, dashes). Matches the bet card and the Bets tracker. */
  betId: "ai-brief",
  name: "The Bohaine Vindicator",
  /** Production domain, no trailing slash */
  url: "https://bohainevindicator.com",
  /** Used as the default <title> and the social image headline */
  tagline: "AI Builder News",
  /** The slogan, in the masthead, footer and social cards */
  motto: "Build or be built over",
  description: "What changed in AI today, for people who build without writing the code.",
  /** Letter or two for the generated favicon */
  mark: "V",
  /** Pages that belong in the sitemap (path, priority) */
  pages: [
    { path: "/", priority: 1.0 },
    { path: "/editions", priority: 0.8 },
    { path: "/ledger", priority: 0.8 },
    { path: "/desks", priority: 0.6 },
    { path: "/builders", priority: 0.6 },
    { path: "/catalog", priority: 0.6 },
    { path: "/about", priority: 0.5 },
    { path: "/standards", priority: 0.4 },
    { path: "/corrections", priority: 0.2 },
    { path: "/privacy", priority: 0.2 },
  ],
  /** "Write to the Editor" Google Form: corrections, tips, Builders of Bohaine submissions */
  contactForm: "https://docs.google.com/forms/d/e/1FAIpQLSfNgD4S5hXnyLDcD5Tt1YfT3b9P6d1b9jTHUSotaQKvUDao4Q/viewform",
  /** Until true, production stays noindex (placeholder up, not launched yet) */
  launched: true,
} as const

/** Shared GA4 "Bets" property. Every bet uses the same tag; reports split by hostname. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-JSE5YJLDXR"

/** Vercel sets VERCEL_ENV at build time. Previews and local builds are noindex and send no analytics. */
export const IS_PROD = process.env.VERCEL_ENV === "production"

/** Indexable only in production after launch */
export const INDEXABLE = IS_PROD && site.launched
