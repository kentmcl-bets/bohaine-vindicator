# Bet starter

Template for Kent's rapid bets: one sharp tool or page, live in a day, tracked from day one.

Per bet, edit `site.config.ts` and `BET.md`, replace `app/page.tsx`, and add the bet's events to
`lib/track.ts` (keep bet_start / bet_complete / bet_share / bet_return so the weekly scorecard reads every
bet the same way).

Built in:
- GA4 (shared "Bets" property via `NEXT_PUBLIC_GA_ID`), production only, URLs cut to origin + path,
  every hit tagged `bet_id`
- Allow-listed events (`lib/track.ts`): nothing a person types ever leaves the page
- Previews and local builds: noindex + robots disallow; production: indexable, sitemap, canonical
- Generated social image and favicon from `site.config.ts`
- Privacy page, 404 page, JSON-LD WebSite
- `sh scripts/launch-check.sh https://domain.com` for the live check

Vercel env var: `NEXT_PUBLIC_GA_ID` (Production). Vercel sets `VERCEL_ENV` itself.
