/**
 * The one file to edit per bet. Everything else (metadata, sitemap, robots, social image, icon,
 * analytics) reads from here.
 */
export const site = {
  /** Short id used in analytics (lowercase, dashes). Matches the bet card and the Bets tracker. */
  betId: "starter",
  name: "Bet Starter",
  /** Production domain, no trailing slash */
  url: "https://example.com",
  /** Used as the default <title> and the social image headline */
  tagline: "One sharp tool, live in a day.",
  description: "Replace with one plain sentence: who it's for and the question it answers.",
  /** Letter or two for the generated favicon */
  mark: "B",
  /** Pages that belong in the sitemap (path, priority) */
  pages: [
    { path: "/", priority: 1.0 },
    { path: "/privacy", priority: 0.2 },
  ],
} as const

/** Shared GA4 "Bets" property. Every bet uses the same tag; reports split by hostname. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? ""

/** Vercel sets VERCEL_ENV at build time. Previews and local builds are noindex and send no analytics. */
export const IS_PROD = process.env.VERCEL_ENV === "production"
