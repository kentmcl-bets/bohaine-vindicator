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
  "dates": [{ "date": "2027-01-15", "label": "Old API keys stop working", "item": "claude-code-background-tasks" }],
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
- `headline`, `dek`: non-empty strings. They cover the lead story only: they
  replace the first item's `title` on the edition itself, so a second story in the headline would go unexplained.
- `dates`: optional, at most 4. Deadlines and switch-overs from this edition's stories, for the "Dates to keep" box.
  Each is `{date, label, item}`: a real date on or after the edition's, a label of 60 characters or fewer, and the slug
  of the story it comes from. The front page carries each one until it passes; omit the field when there are none.
- `fine_print`: optional, one per edition: `{said, meant, who, source_url, source_name}` for the "Fine Print" box. `said` is a
  verbatim quote (200 characters or fewer, without its own quotation marks); `meant` is the paper's translation (140 or
  fewer); `who` is the company credited under the quote (falls back to `source_name`). Leave the field out and the box disappears.
- `sample`: optional boolean. `true` = placeholder; shown only while `site.launched` is false, and excluded
  everywhere (pages, archive, catalog mentions, sitemap, RSS) once launched. Real editions omit it or use false.
- `items`: 1 to 6, ranked by importance (first = lead story).
  - `slug`: lowercase letters, digits, dashes; unique within the edition. Used as the `#anchor`.
  - `desk`: one of the four desks below. (The old `section` field is gone; a file that still has it fails.)
  - `title`, `body`, `why`, `source_name`: non-empty strings. Body is plain text or light markdown
    (`**bold**`, `[text](https://url)`); nothing else is rendered.
  - `source_url`: `http(s)://` URL.
  - `catalog`: array of catalog slugs (may be empty). Every slug must exist in `content/catalog/`.

  - `what`: what happened, in plain words (260 characters or fewer). Shown on the front page under the headline.
  - `why`: **the upshot**, printed under that label. What the news comes to for a builder, not a repeat of `what`.
  - `weight`: 1 to 5, how big the story is. It sets how long the story holds the front page (`lib/rank.ts`). Default 4
    for the lead, 2 for the rest.
  - `figure`: optional small chart, from numbers or dates in the source. Either
    `{"kind": "bars", "title": "...", "rows": [{"label": "Lite", "value": 0.25, "display": "$0.25"}]}` or
    `{"kind": "timeline", "points": [{"date": "2027-01-04", "label": "Apps go offline"}]}`, 2 to 4 entries, labels 24 characters or fewer.
  - `update`: optional later news on a story that's still up: `{date, text, source_url}`.
  - `image`: optional photo, one per story: `{file, alt, caption, credit, page}`. `file` is a JPEG in
    `public/photos/` (500 KB at most, named `<edition date>-<item slug>.jpg`); `page` is where it came from.
    `scripts/photo.py` finds, prepares and attaches them. Public domain, CC0 or no known restrictions only.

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
  references it, at least one visible builder lists it in `built_with`, or it's a model in the Ledger. Its page lists every mention, newest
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
- `image`: optional `{file, alt}`, a 1200x800 JPEG of the top of the project's own home page in `public/builders/`
  (500 KB max). Shown on the front page, in the list and on its page.
- `featured`: real `YYYY-MM-DD` date it was first featured. `/builders` lists newest featured first.
- `sample`: optional boolean, same rule as editions: shown only while `site.launched` is false.

## The Ledger: `content/ledger/models.json`

One file drives `/ledger` (radar chart, table and fine print). It is required: the build fails without it.

```json
{
  "updated": "2027-01-04",
  "axes": [
    { "key": "coding", "label": "Coding", "benchmark": "bench-slug", "benchmark_name": "Bench Name", "unit": "%", "what": "One plain line: what it measures." },
    { "key": "agents", "label": "Agents", "benchmark": "...", "benchmark_name": "...", "unit": "%", "what": "..." },
    { "key": "reasoning", "label": "Science", "benchmark": "...", "benchmark_name": "...", "unit": "%", "what": "..." }
  ],
  "models": [
    {
      "slug": "some-model-1",
      "name": "Some Model 1",
      "lab": "some-lab",
      "released": "2026-12-01",
      "tier": "flagship",
      "open_weights": false,
      "openrouter_id": "some-lab/some-model-1",
      "context_tokens": 1000000,
      "price_in_per_m": 5,
      "price_out_per_m": 25,
      "input_modalities": ["text", "image"],
      "tools": true,
      "facts_source_url": "https://openrouter.ai/some-lab/some-model-1",
      "facts_as_of": "2027-01-04",
      "scores": {
        "coding": { "value": 80.1, "source_url": "https://...", "source_name": "Some Lab", "setting": "max effort, no tools" }
      }
    }
  ]
}
```

Rules (enforced by `validateLedger` in `lib/content-core.ts`):
- `updated`, `released`, `facts_as_of`: real `YYYY-MM-DD` dates.
- `axes`: exactly three, keys `coding`, `agents`, `reasoning`, in that order. `benchmark` is a slug; `label`,
  `benchmark_name` and `what` are non-empty; `unit` is a string (may be empty). With unit `%`, scores must be 0-100.
- `slug`: unique, and `content/catalog/<slug>.json` must exist with kind `model`. `lab` must be a catalog entry of
  kind `lab`.
- `tier`: `flagship` or `fast`. `open_weights`, `tools`: booleans.
- `openrouter_id`: the exact OpenRouter id, or `null` if it isn't listed there.
- `context_tokens`: integer above 0. Prices: USD per 1M tokens, 0 or more.
- `input_modalities`: non-empty, no repeats, from `text`, `image`, `audio`, `video`, `file`.
- `facts_source_url`, `scores.*.source_url`: `https://` only.
- `scores`: keys among the three axes. **Leave an axis out when the lab didn't report it.** Never guess, never use 0.
  `source_name` and `setting` are required; the setting is the note shown on the score's link.

Editorial rules (not enforceable in code):
- A score comes only from the model maker's own launch post, model card or system card. Never from Artificial
  Analysis, LMArena or OpenRouter's `benchmarks` field: those aren't ours to republish.
- Model order is table and picker order. The default comparison is the newest flagship from each of the first three
  labs in the file.
- The site derives the other two radar axes: Value (`(3 * in + out) / 4`, log scale, cheaper is farther out) and
  Context (log scale). Every axis is scaled between the weakest and strongest model in the file.

`npm run ledger:refresh` updates prices, context, inputs, tools and `facts_as_of` from OpenRouter for every model with
an `openrouter_id`, then sets `updated`. It prints what changed and which ids are gone, and never touches scores. If
the fetch fails it exits nonzero and writes nothing. Run `node scripts/ledger-refresh.mjs <file>` for another file, or
add `--dry-run` to look without writing. Run `npm run validate` afterward.

## Reader votes: `content/votes.json`

Written by `python3 scripts/votes.py` from the site's own analytics: `{"<edition date>/<story slug>": {"boost": 0.25, "hot": false}}`.
No counts are stored. A missing file means no votes.
