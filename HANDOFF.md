# Project Handoff

## Goal

Build a pipeline from the Notion database `前端知识点梳理` into Anki flashcards for frontend interview preparation.

## Current State

- Full Notion export complete (330 pages).
- Card generation, migration, and curation are complete.
- **All cards have been reviewed and rewritten** into Q&A format suitable for Anki recall.
- Cards are stored in a single directory `cards-final/` (merged from the old `cards/` + `cards-curated/` dual-directory structure).
- Static code highlighting works on both desktop and mobile Anki.
- Audio script generation is working; TTS synthesis requires valid Volcengine credentials.

## Card Review Summary

Original auto-generated cards from Notion had pervasive quality issues: noun-phrase titles instead of questions, over-splitting (up to 19 fragments from one page), image-only placeholders, duplicated content, and code errors. All 537 cards were reviewed and consolidated:

| Metric | Before | After |
|---|---|---|
| Total cards | 537 | 374 |
| Cards rewritten | — | 160 |
| Cards deleted/merged | — | 163 |

Every card now follows these standards:
- **Title** is a clear Chinese question
- **Body** is structured (headings, bullets, tables, code) and easy to memorize
- **Complex topics** include detailed explanation sections
- No image placeholders, no content duplication, no code errors

## Directory Structure

```
cards/              # Original auto-generated cards (archived, no longer used for import)
cards-curated/      # Original manual overrides (archived, merged into cards-final/)
cards-final/        # Single source of truth — all reviewed cards live here
  ├── js/           # 78 cards
  ├── 网络-浏览器/   # 76 cards
  ├── node/         # 49 cards
  ├── css/          # 46 cards
  ├── react/        # 34 cards
  ├── ts/           # 31 cards
  ├── webpack/      # 18 cards
  ├── 性能优化/      # 15 cards
  ├── 工程化/        # 14 cards
  ├── html/         # 7 cards
  ├── 算法/          # 3 cards
  └── 测试/          # 3 cards
```

## Important Files

| File | Role |
|---|---|
| `src/pull-notion-database.ts` | Pull Notion database, expand nested/synced blocks, write JSON |
| `src/migrate-notion-cards.ts` | Convert Notion pages → Markdown cards in `cards/` |
| `src/generate-migration-todo.ts` | Generate migration progress report |
| `src/import-anki-staging.ts` | Import `cards-final/` → Anki via AnkiConnect (single directory) |
| `src/review-audio.ts` | Generate TTS review scripts from card corpus |
| `src/migrate-to-final.ts` | One-time script to merge `cards/` + `cards-curated/` → `cards-final/` |
| `output/notion-full.json` | Full Notion export data |
| `output/anki-staging-summary.json` | Current imported card index |

## Anki Import

- Deck: `Frontend::Staging`
- Note type: `FE Knowledge Card`
- Imported cards: **374**
- Import source: `cards-final/` only (no merge logic needed)
- Code highlighting: static `highlight.js` at import time (atom-one-dark theme CSS embedded in note type)

## Useful Commands

```bash
pnpm install                        # Install dependencies
pnpm check                          # Type-check
pnpm staging:anki                   # Import cards-final/ to Anki
pnpm staging:anki -- --dry-run      # Preview import
pnpm audio:prepare                  # Generate review audio scripts
pnpm audio:synthesize -- --theme X  # Synthesize TTS audio
```

## Environment

- `NOTION_TOKEN` in `.env.local` (required for Notion pull)
- `VOLCENGINE_TTS_APP_ID` + `VOLCENGINE_TTS_ACCESS_KEY` in `.env.local` (for audio synthesis only)
- AnkiConnect at `http://127.0.0.1:8765` (for staging:anki)

## Recommended Next Steps

1. Review the `Frontend::Staging` deck in Anki and iterate on any remaining weak cards.
2. Generate first review-audio batch (性能优化, 工程化, react are high-priority modules).
3. Decide whether to promote staging directly to a permanent review deck.
