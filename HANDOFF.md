# Project Handoff

## Goal

Build a safe pipeline from the Notion database `前端知识点梳理` into Anki.

The intended final flow is:

1. Pull Notion data locally.
2. Preserve the original body as Markdown.
3. Render Markdown to HTML for Anki display.
4. Handle code blocks with static syntax highlighting.
5. Preview a small sample in Anki first.
6. Decide splitting rules for long entries.
7. Only then do a staged full import.

## Current State

- Root repo has been initialized as `Node + TypeScript + pnpm`.
- The two directories below are reference repositories only and are intentionally ignored by the root repo:
  - `notion-sdk-js/`
  - `anki-connect/`
- Full Notion export is complete.
- A preview-only Anki import path is working.
- Static code highlighting is working in the preview cards without relying on desktop-only add-on execution at review time.

## Important Files

- `src/pull-notion-database.ts`
  - Pulls the Notion database.
  - Expands nested blocks and synced blocks.
  - Preserves Markdown.
  - Writes export JSON files.
- `src/import-anki-preview.ts`
  - Creates the preview deck and preview note type in Anki.
  - Selects representative sample notes.
  - Converts Markdown to HTML.
  - Applies static syntax highlighting to code blocks with `highlight.js`.
- `output/notion-full.json`
  - Full exported Notion data.
- `output/notion-sample.json`
  - Early sample export.
- `output/anki-preview-summary.json`
  - Summary of the currently imported preview notes.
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

## Anki Preview Status

Preview deck:

- Deck: `Frontend::Preview`
- Note type: `FE Note Preview`

Current preview import contains 6 representative notes:

- `简单介绍一下redux`
- `手写Omit`
- `手写apply`
- `执行上下文`
- `如何优化webpack配置提升页面性能`
- `什么是process.nextTick()；与setTimeout(0)的区别`

These were chosen to cover:

- short memory note
- short code note
- medium code note
- medium-long memory note with toggles/code
- clearly too-long memory note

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

Import the preview notes into Anki:

```bash
pnpm preview:anki
```

## Environment Notes

- `NOTION_TOKEN` is expected in `.env.local`.
- AnkiConnect is expected at `http://127.0.0.1:8765`.
- The current work was done against the local desktop Anki profile only.
- If moving to another computer:
  - copy or recreate `.env.local`
  - ensure Anki + AnkiConnect are installed and running
  - sync Anki separately if you want the preview cards on another device

## Recommended Next Steps

1. Review the 6 preview cards in `Frontend::Preview`.
2. Decide which of them feel acceptable as single cards and which feel too long.
3. Define splitting rules for long notes.
4. Add a dry-run generator for the full Anki payload before any real full import.
5. Keep the final full import in a non-default deck first.

## Open Questions

- What exact threshold makes a note feel too long in practice?
- Should long notes be split by heading, by toggle, or by concept chunk?
- Should programming notes use the same note type as memory notes?
- Should empty or placeholder notes be skipped automatically or tracked in a separate todo list?
