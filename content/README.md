# Content contract

The site reads these JSON files at build time. Every file is validated (`lib/content.ts`); any error fails
the build with a list of what's wrong, so a bad edition never ships. Adding an edition = adding one file and
any new catalog entries it references, then deploying.

## Editions: `content/editions/YYYY-MM-DD.json`

One file per edition. The file name must equal `date`.

```json
{
  "date": "2027-01-04",
  "number": 3,
  "headline": "Front-page lead headline",
  "dek": "One-line summary of the day",
  "sample": false,
  "items": [
    {
      "slug": "claude-code-background-tasks",
      "section": "tools",
      "title": "Item headline",
      "body": "2-4 sentences. Light markdown only: **bold** and [link text](https://...). Blank line = new paragraph.",
      "why": "One line: why it matters to a builder.",
      "source_url": "https://www.anthropic.com/news/...",
      "source_name": "Anthropic",
      "catalog": ["claude-code", "anthropic"]
    }
  ]
}
```

Rules (enforced):
- `date`: real calendar date, `YYYY-MM-DD`, unique, equal to the file name.
- `number`: positive integer, unique across editions (the "No." in "Vol. I, No. 3").
- `headline`, `dek`: non-empty strings. The headline is the front-page lead; it sits above the first item.
- `sample`: optional boolean. `true` = placeholder; shown only while `site.launched` is false, and excluded
  everywhere (pages, archive, catalog mentions, sitemap, RSS) once launched. Real editions omit it or use false.
- `items`: 1 to 6, ranked by importance (first = lead story).
  - `slug`: lowercase letters, digits, dashes; unique within the edition. Used as the `#anchor`.
  - `section`: one of `builders`, `tools`, `models`, `ideas`, `industry`.
  - `title`, `body`, `why`, `source_name`: non-empty strings. Body is plain text or light markdown
    (`**bold**`, `[text](https://url)`); nothing else is rendered.
  - `source_url`: `http(s)://` URL.
  - `catalog`: array of catalog slugs (may be empty). Every slug must exist in `content/catalog/`.

Volume ("Vol. I") is computed: Vol. I is the calendar year of the first edition, Vol. II the next year.

## Catalog: `content/catalog/<slug>.json`

```json
{
  "slug": "claude-code",
  "name": "Claude Code",
  "kind": "tool",
  "one_liner": "What it is, in one line.",
  "url": "https://www.anthropic.com/claude-code"
}
```

- `slug` equals the file name; `kind` is one of `model`, `tool`, `lab`, `technique`; `url` is `http(s)://`.
- An entry gets a page (`/catalog/<slug>`) and an index listing only once at least one visible edition item
  references it. Its page lists every mention, newest first, derived at build time.
