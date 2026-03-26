# gzproject

Root workspace for the Notion -> Anki import tooling.

## Stack

- Node.js
- TypeScript
- pnpm

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm check
pnpm pull:notion -- 'https://www.notion.so/...'
pnpm audio:prepare
```

## Review Audio

Generate theme-based review scripts from the active staging card set:

```bash
pnpm audio:prepare
pnpm audio:prepare -- --theme react
pnpm audio:prepare -- --theme code --limit 20
```

Synthesize audio after valid TTS credentials are configured:

```bash
pnpm audio:synthesize -- --theme react
pnpm audio:synthesize -- --theme code --overwrite
```

## Repository layout

- `src/`: root TypeScript application code.
- `notion-sdk-js/`: upstream Notion SDK checkout kept as a separate repository.
- `anki-connect/`: upstream AnkiConnect checkout kept as a separate repository.

The two upstream repositories are intentionally ignored by the root Git repository to avoid
accidentally turning them into embedded Git repositories.
