# Project Handoff

## Goal

Build a safe pipeline from the Notion database `前端知识点梳理` into Anki.

The intended final flow is:

1. Pull Notion data locally.
2. Preserve the original body as Markdown.
3. Split and normalize long entries into local Markdown cards.
4. Track migration progress with a todo list.
5. Curate or rewrite weak cards in a curated override layer.
6. Render Markdown to HTML for Anki display.
7. Handle code blocks with static syntax highlighting.
8. Import the full reviewed set into a staging deck.

## Current State

- Root repo has been initialized as `Node + TypeScript + pnpm`.
- The two directories below are reference repositories only and are intentionally ignored by the root repo:
  - `notion-sdk-js/`
  - `anki-connect/`
- Full Notion export is complete.
- Card generation from Notion export is working.
- Migration todo generation is working.
- A staging-only Anki import path is working.
- Static code highlighting is working in the knowledge cards without relying on desktop-only add-on execution at review time.
- `Preview` import path has been removed to avoid confusion; the only active review deck is `Frontend::Staging`.
- P0 supplementation is complete.
- P1 supplementation has been added in monitoring/stability, SSR/hydration/caching, and auth/permission topics.

## Important Files

- `src/pull-notion-database.ts`
  - Pulls the Notion database.
  - Expands nested blocks and synced blocks.
  - Preserves Markdown.
  - Writes export JSON files.
- `src/migrate-notion-cards.ts`
  - Converts Notion export pages into local Markdown card files under `cards/`.
  - Splits long entries into multiple cards when needed.
  - Preserves metadata for later curation/import.
- `src/generate-migration-todo.ts`
  - Generates a readable todo list from the migration manifest.
- `src/import-anki-staging.ts`
  - Imports `cards/` plus `cards-curated/` into the staging deck.
  - Merges overrides by `card_id`.
  - Converts Markdown to HTML.
  - Applies static syntax highlighting to code blocks with `highlight.js`.
- `output/notion-full.json`
  - Full exported Notion data.
- `cards/`
  - Generated base card files from the Notion export.
- `cards-curated/`
  - Manually improved cards and new supplemental cards.
- `MIGRATION_TODO.md`
  - Trackable migration progress report.
- `output/anki-staging-summary.json`
  - Summary of the currently imported staging notes.
- `TODO.md`
  - Short task checklist.

## Notion Export Status

Source database:

- URL: `https://www.notion.so/mcmichael/e28897adc5254439b7a0a4a74eadbb64?v=1d38624ea2314635953d4c1479c62233`
- Database title: `前端知识点梳理`

Export result:

- Full file: `output/notion-full.json`
- Total pages: `330`
- Pages with code blocks: `115`

Observed content shape:

- Most entries are memory-style notes.
- Some entries are programming/code notes.
- Some entries are clearly too long for a single Anki card.
- A few entries have empty or nearly empty content.

Rough implications:

- Do not import everything 1:1 as single cards.
- Long entries should likely be split by `##` headings, toggle groups, or other structural boundaries.
- Empty entries should probably be skipped or added to a cleanup list.

## Migration Status

- Source pages: `330`
- Completed: `330`
- Pending: `0`
- Skipped: `6`

Current generated base cards:

- Generated cards: `481`
- Pages with warnings: `60`

Current staging import:

- Deck: `Frontend::Staging`
- Note type: `FE Knowledge Card`
- Imported cards: `537`
- Curated cards in import: `75`

Recent P1 additions:

- `工程化`
  - monitoring architecture
  - RUM vs Lighthouse
  - source map based incident tracing
  - gray release / feature flag / A-B test
  - cache layering
  - static asset rollback
  - release-time white screen incident handling
- `react`
  - why SSR can still white-screen
  - streaming SSR with Suspense
  - why HTML can be visible before hydration makes it interactive
- `网络/浏览器`
  - access token vs refresh token
  - refresh storm handling
  - RBAC / ABAC and frontend permission boundaries

## Code Highlighting Decision

There was a question about using the desktop add-on:

- Shige Syntax Highlighter is desktop-focused.
- It should not be treated as the runtime solution for mobile review.

Current implementation avoids depending on that add-on:

- Markdown code fences are converted to highlighted HTML during import.
- `highlight.js` is used in the import script.
- CSS for syntax highlighting is embedded directly into the Anki note type styling.

This is the safer approach because:

- desktop Anki only needs to display the rendered result
- iOS only needs HTML + CSS after sync
- no add-on execution is required on the mobile side

## Installed / Used Packages

Root project dependencies currently include:

- `@notionhq/client`
- `dotenv`
- `marked`
- `highlight.js`

Dev dependencies:

- `typescript`
- `tsx`
- `@types/node`

## Useful Commands

Install dependencies:

```bash
pnpm install
```

Type-check:

```bash
pnpm check
```

Build:

```bash
pnpm build
```

Pull Notion data:

```bash
pnpm pull:notion -- 'https://www.notion.so/mcmichael/e28897adc5254439b7a0a4a74eadbb64?v=1d38624ea2314635953d4c1479c62233' --out output/notion-full.json
```

Generate local cards:

```bash
pnpm migrate:cards
```

Generate migration todo:

```bash
pnpm migrate:todo
```

Import the staging notes into Anki:

```bash
pnpm staging:anki
```

Dry-run the staging import:

```bash
pnpm staging:anki -- --dry-run
```

## Environment Notes

- `NOTION_TOKEN` is expected in `.env.local`.
- AnkiConnect is expected at `http://127.0.0.1:8765`.
- The current work was done against the local desktop Anki profile only.
- If moving to another computer:
  - copy or recreate `.env.local`
  - ensure Anki + AnkiConnect are installed and running
  - sync Anki separately if you want the staging cards on another device

## Review Audio Notes

The next planned step is generating review audio from the cleaned card corpus.

Recommended input source:

1. Treat `output/anki-staging-summary.json` as the index of the active review set.
2. Read card content from local Markdown, not from raw Notion export and not from Anki HTML.
3. Prefer `cards-curated/` content when a curated card exists; it already contains cleaner titles, rewritten answers, split cards, and supplemental knowledge.
4. Fall back to `cards/` only when no curated override exists.

Why Markdown should be the audio source:

- Markdown body is cleaner than raw Notion toggle structure.
- It avoids reading Anki HTML/CSS noise.
- Curated cards already reflect improved wording for spoken review.

Suggested audio generation rules:

- Use `card_title` as the spoken question.
- Flatten headings and bullets into natural spoken Chinese.
- Do not read YAML frontmatter.
- For code-heavy cards, summarize the concept instead of reading code line by line.
- Keep one audio segment per card, or batch 10-20 cards per module.
- Prioritize modules in this order for audio:
  1. `性能优化`
  2. `工程化`
  3. `react`
  4. `网络/浏览器`
  5. `测试`
  6. `ts`

Suggested first audio batch:

- White screen / first screen / monitoring / cache layering / SSR-hydration related cards.
- These are high-frequency interview topics and are better suited to spoken repetition than purely code-writing cards.

## Recommended Next Steps

1. Review `Frontend::Staging` by module and keep curating weak cards.
2. Generate the first review-audio batch from the staging Markdown source.
3. Decide whether to keep a separate final deck or promote staging directly.
4. Clean up the skipped placeholder pages if the source Notion content gets filled later.

## Open Questions

- Which modules should be turned into audio first after the recommended first batch?
- Which staging cards still feel too long or too vague during review?
- Should staging eventually become the permanent review deck, or should there be a separate release deck?
