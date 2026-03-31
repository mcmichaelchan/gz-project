# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**gzproject** is a Notion → Anki flashcard pipeline for Chinese frontend interview preparation. The source database is `前端知识点梳理` (330 pages) in Notion. The pipeline pulls data, generates local Markdown cards, curates them, and imports into Anki with static syntax highlighting. An optional TTS step generates audio review scripts.

## Commands

```bash
pnpm install                                    # Install dependencies
pnpm check                                      # Type-check (no emit)
pnpm build                                      # Compile to dist/

# Pipeline steps (run in order):
pnpm pull:notion -- 'https://www.notion.so/...'         # Pull Notion database
pnpm pull:notion -- '<url>' --out output/notion-full.json --limit 50  # With options
pnpm migrate:cards                              # Generate cards/ from notion-full.json
pnpm migrate:cards -- --module react            # Single module only
pnpm migrate:todo                               # Regenerate MIGRATION_TODO.md
pnpm staging:anki                               # Import all cards into Anki
pnpm staging:anki -- --dry-run                  # Preview import without writing
pnpm staging:anki -- --limit 10                 # Limit cards imported

# Audio review:
pnpm audio:prepare                              # Generate all theme scripts
pnpm audio:prepare -- --theme react --limit 20 # Single theme
pnpm audio:synthesize -- --theme react          # Synthesize TTS audio (requires credentials)
pnpm audio:synthesize -- --theme react --overwrite
```

## Architecture

### Data Flow

```
Notion DB → output/notion-full.json → cards/ (archived, auto-generated)
                                    ↘ cards-curated/ (archived, manual overrides)
                                         ↓ (merged via migrate-to-final)
                                    cards-final/ (374 reviewed cards, single source of truth)
                                         ↓
                               output/anki-staging-summary.json
                               Anki: Frontend::Staging (374 notes)
                                         ↓
                               output/review-audio/ (11 theme bundles)
```

### Key Source Files

- **`src/pull-notion-database.ts`** — Notion SDK client; recursively fetches all block children including synced blocks; writes crash-resilient `.partial.json` snapshots; outputs `output/notion-full.json`
- **`src/migrate-notion-cards.ts`** — Splits long Notion pages into multiple cards using a `planCards` algorithm (splits at `heading_2`/`heading_3`/toggle boundaries when content exceeds ~900 chars); writes `cards/<module>/<slug>--<pageId>/<NN>.md` with YAML frontmatter
- **`src/import-anki-staging.ts`** — Loads cards from `cards-final/` (single directory); converts Markdown → HTML via `marked`; applies static `highlight.js` syntax highlighting (atom-one-dark theme); connects to AnkiConnect at `http://127.0.0.1:8765`; does a **full replacement** (deletes all tagged notes before reimporting)
- **`src/review-audio.ts`** — Groups cards into 11 themes; extracts spoken text from Markdown (strips code fences, summarizes code-heavy cards); optionally synthesizes via Volcengine TTS SSE API with `ffmpeg` for audio processing

### Card Storage Model

- `cards-final/` — All reviewed cards (single source of truth, used by import script)
- `cards/` — Archived auto-generated base cards (no longer used for import)
- `cards-curated/` — Archived manual overrides (merged into cards-final/)
- `cards/_meta/` — Module manifests and migration data (auto-generated)
- Card frontmatter fields: `card_id`, `source_page_id`, `module`, `knowledge_type`, `importance`, `difficulty`, `card_title`, `split_reason`, `warnings`

### Anki Integration

- Deck: `Frontend::Staging`; Note type: `FE Knowledge Card`
- Tags: `module::<slug>`, `type::<slug>`, `curated`, `has-code`, `warning::<type>`
- **Code highlighting is applied at import time**, not at review time — CSS is embedded in the note type styling so iOS Anki works without any add-ons

## Environment Setup

`.env.local` is required (not committed). See `.env.example` for the template:

```
NOTION_TOKEN=...                    # Notion integration token
VOLCENGINE_TTS_APP_ID=...          # Only needed for audio synthesis
VOLCENGINE_TTS_ACCESS_KEY=...      # Only needed for audio synthesis
```

AnkiConnect must be running at `http://127.0.0.1:8765` for `staging:anki` commands.

## Knowledge Modules

The 11 content modules (in Chinese as used in card paths): `js`, `ts`, `css`, `html`, `react`, `node`, `webpack`, `算法`, `性能优化`, `工程化`, `网络-浏览器`, `测试`
