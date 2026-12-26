# Content contract

The site reads these JSON files at build time. Every file is validated (`lib/content-core.ts`, also runnable on its own with `npm run validate`); any error fails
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
      "desk": "workbench",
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
  - `desk`: one of the four desks below. (The old `section` field is gone; a file that still has it fails.)
  - `title`, `body`, `why`, `source_name`: non-empty strings. Body is plain text or light markdown
    (`**bold**`, `[text](https://url)`); nothing else is rendered.
  - `source_url`: `http(s)://` URL.
  - `catalog`: array of catalog slugs (may be empty). Every slug must exist in `content/catalog/`.

### Desks

Every item runs on exactly one desk. Each desk has a page (`/desks/<desk>`) listing every visible item filed
there, newest first; `/desks` lists all four with counts. Labels and descriptions live in `lib/content-core.ts`.

| `desk`      | Label            | What goes there |
|-------------|------------------|-----------------|
| `apps`      | App Builders     | No-code / vibe-coding app builders: Lovable, Bolt, Replit, Claude and ChatGPT artifacts |
| `agents`    | The Agents' Desk | Agents, MCP, automations, assistants that act |
| `workbench` | The Workbench    | For people who still code and use AI to augment: Claude Code, Cursor, Codex, IDE features |
| `models`    | Models           | Model releases, pricing, limits, lab moves |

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
  references it or at least one visible builder lists it in `built_with`. Its page lists every mention, newest
  first, then "Built with this" (the builders made with it), all derived at build time.

## Builders of Bohaine: `content/builders/<slug>.json`

A spotlight on something a person built by directing AI. One file per builder; the file name must equal `slug`.

```json
{
  "slug": "tidy-ledger",
  "name": "Tidy Ledger",
  "url": "https://tidyledger.example",
  "one_liner": "What it is and what it does, in one line.",
  "story": "2-4 short paragraphs. Light markdown only: **bold** and [link text](https://...). Blank line = new paragraph.",
  "built_with": ["lovable", "claude-code"],
  "audience": "One line: who it's for.",
  "status": "live",
  "from_publisher": false,
  "featured": "2027-01-04",
  "sample": false
}
```

Rules (enforced):
- `slug`: lowercase letters, digits, dashes; equal to the file name. Page: `/builders/<slug>`.
- `name`, `one_liner`, `story`, `audience`: non-empty strings. `story` renders like an item body.
- `url`: `http(s)://` URL. It becomes the "Visit <name>" button.
- `built_with`: array of catalog slugs (may be empty, no repeats). Every slug must exist in `content/catalog/`.
  Each one shows as a chip linking to its catalog page, and the builder appears under that entry's
  "Built with this".
- `status`: `live` or `beta`.
- `from_publisher`: required boolean. `true` adds the disclosure line "From the publisher's workshop: built by
  the person who runs the Vindicator."
- `featured`: real `YYYY-MM-DD` date it was first featured. `/builders` lists newest featured first.
- `sample`: optional boolean, same rule as editions: shown only while `site.launched` is false.
