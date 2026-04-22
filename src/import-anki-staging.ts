import { readFile, readdir, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import process from "node:process"
import hljs from "highlight.js"
import { marked, type Tokens } from "marked"

const DEFAULT_CARDS_DIR = path.resolve(process.cwd(), "cards-final")
const DEFAULT_SUMMARY_FILE = path.resolve(
  process.cwd(),
  "output",
  "anki-staging-summary.json"
)
const ANKI_CONNECT_URL = "http://127.0.0.1:8765"
const STAGING_DECK = "Frontend::Staging"
const STAGING_MODEL = "FE Knowledge Card"
const IMPORT_TAG = "import::knowledge-staging"
const require = createRequire(import.meta.url)
const HIGHLIGHT_THEME_PATH = require.resolve(
  "highlight.js/styles/atom-one-dark.css"
)

type Args = {
  cardsDir: string
  deckName: string
  modelName: string
  summaryFile: string
  dryRun: boolean
  limit: number | null
}

type FrontmatterData = {
  cardId: string
  sourcePageId: string | null
  sourceTitle: string | null
  sourceUrl: string | null
  module: string | null
  knowledgeType: string | null
  importance: string | null
  difficulty: string | null
  lastEditedAt: string | null
  relatedQuestionIds: string[]
  cardTitle: string
  cardIndex: number | null
  cardTotal: number | null
  splitReason: string | null
  titlePath: string[]
  warnings: string[]
}

type CardSource = {
  absolutePath: string
  relativePath: string
  isCurated: boolean
  frontmatter: FrontmatterData
  rawMarkdown: string
  bodyMarkdown: string
}

type AnkiResponse<T> = {
  result: T
  error: string | null
}

type AnkiNote = {
  deckName: string
  modelName: string
  fields: Record<string, string>
  tags: string[]
}

type SummaryItem = {
  noteId: number | null
  cardId: string
  title: string
  module: string | null
  warnings: string[]
  relativePath: string
  curated: boolean
  sourceUrl: string | null
}

marked.use({
  gfm: true,
  breaks: false,
})

function parseArgs(argv: string[]): Args {
  let cardsDir = DEFAULT_CARDS_DIR
  let deckName = STAGING_DECK
  let modelName = STAGING_MODEL
  let summaryFile = DEFAULT_SUMMARY_FILE
  let dryRun = false
  let limit: number | null = null

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]

    if (token === "--") {
      continue
    }

    if (token === "--cards-dir") {
      cardsDir = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }

    if (token === "--deck") {
      deckName = argv[index + 1] ?? deckName
      index += 1
      continue
    }

    if (token === "--model") {
      modelName = argv[index + 1] ?? modelName
      index += 1
      continue
    }

    if (token === "--summary-file") {
      summaryFile = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }

    if (token === "--limit") {
      const raw = argv[index + 1] ?? ""
      const parsed = Number(raw)
      limit = Number.isInteger(parsed) && parsed > 0 ? parsed : null
      index += 1
      continue
    }

    if (token === "--dry-run") {
      dryRun = true
    }
  }

  return {
    cardsDir,
    deckName,
    modelName,
    summaryFile,
    dryRun,
    limit,
  }
}

function slugify(value: string | null): string | null {
  if (!value) {
    return null
  }

  const slug = value
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, "-")
    .replaceAll(/^-+|-+$/g, "")

  return slug || null
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

function parseScalar(raw: string): unknown {
  const trimmed = raw.trim()

  if (trimmed === "null") {
    return null
  }

  if (trimmed === "[]") {
    return []
  }

  if (trimmed === "true") {
    return true
  }

  if (trimmed === "false") {
    return false
  }

  if (/^-?\d+$/.test(trimmed)) {
    return Number(trimmed)
  }

  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return JSON.parse(trimmed)
  }

  return trimmed
}

function normalizeStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : []
}

function normalizeFrontmatter(data: Record<string, unknown>): FrontmatterData {
  return {
    cardId:
      typeof data.card_id === "string"
        ? data.card_id
        : typeof data.cardId === "string"
          ? data.cardId
          : "",
    sourcePageId:
      typeof data.source_page_id === "string" ? data.source_page_id : null,
    sourceTitle:
      typeof data.source_title === "string" ? data.source_title : null,
    sourceUrl: typeof data.source_url === "string" ? data.source_url : null,
    module: typeof data.module === "string" ? data.module : null,
    knowledgeType:
      typeof data.knowledge_type === "string" ? data.knowledge_type : null,
    importance: typeof data.importance === "string" ? data.importance : null,
    difficulty: typeof data.difficulty === "string" ? data.difficulty : null,
    lastEditedAt:
      typeof data.last_edited_at === "string" ? data.last_edited_at : null,
    relatedQuestionIds: normalizeStringArray(data.related_question_ids),
    cardTitle:
      typeof data.card_title === "string"
        ? data.card_title
        : typeof data.source_title === "string"
          ? data.source_title
          : "(Untitled)",
    cardIndex: typeof data.card_index === "number" ? data.card_index : null,
    cardTotal: typeof data.card_total === "number" ? data.card_total : null,
    splitReason:
      typeof data.split_reason === "string" ? data.split_reason : null,
    titlePath: normalizeStringArray(data.title_path),
    warnings: normalizeStringArray(data.warnings),
  }
}

function parseCardFile(content: string): {
  frontmatter: FrontmatterData
  bodyMarkdown: string
} {
  if (!content.startsWith("---\n")) {
    throw new Error("Card file is missing frontmatter")
  }

  const endMarker = "\n---\n"
  const endIndex = content.indexOf(endMarker, 4)

  if (endIndex === -1) {
    throw new Error("Card file has unterminated frontmatter")
  }

  const frontmatterRaw = content.slice(4, endIndex)
  const bodyRaw = content.slice(endIndex + endMarker.length).trim()
  const data: Record<string, unknown> = {}
  let currentListKey: string | null = null

  for (const line of frontmatterRaw.split("\n")) {
    if (!line.trim()) {
      continue
    }

    if (line.startsWith("  - ")) {
      if (!currentListKey) {
        continue
      }
      const current = data[currentListKey]
      const list = Array.isArray(current) ? current : []
      list.push(parseScalar(line.slice(4)))
      data[currentListKey] = list
      continue
    }

    currentListKey = null
    const separatorIndex = line.indexOf(":")
    if (separatorIndex === -1) {
      continue
    }

    const key = line.slice(0, separatorIndex).trim()
    const value = line.slice(separatorIndex + 1).trim()

    if (!value) {
      data[key] = []
      currentListKey = key
      continue
    }

    data[key] = parseScalar(value)
  }

  return {
    frontmatter: normalizeFrontmatter(data),
    bodyMarkdown: stripTitleHeading(bodyRaw),
  }
}

function stripTitleHeading(markdown: string): string {
  const lines = markdown.split("\n")
  if (lines[0]?.startsWith("# ")) {
    const rest = lines.slice(1)
    if (rest[0]?.trim() === "") {
      rest.shift()
    }
    return rest.join("\n").trim()
  }

  return markdown.trim()
}

async function collectMarkdownFiles(rootDir: string): Promise<string[]> {
  const files: string[] = []

  async function walk(currentDir: string): Promise<void> {
    let entries: Array<{
      name: string
      isDirectory(): boolean
      isFile(): boolean
    }>

    try {
      entries = await readdir(currentDir, {
        withFileTypes: true,
        encoding: "utf8",
      })
    } catch {
      return
    }

    for (const entry of entries) {
      if (entry.name === "_meta") {
        continue
      }

      const absolutePath = path.join(currentDir, entry.name)
      if (entry.isDirectory()) {
        await walk(absolutePath)
        continue
      }

      if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(absolutePath)
      }
    }
  }

  await walk(rootDir)
  return files.sort((left, right) => left.localeCompare(right, "zh-Hans-CN"))
}

async function loadCardSources(
  cardsDir: string,
  limit: number | null
): Promise<CardSource[]> {
  const files = await collectMarkdownFiles(cardsDir)
  const sources: CardSource[] = []

  for (const absolutePath of files) {
    const relativePath = path.relative(cardsDir, absolutePath)
    const rawMarkdown = await readFile(absolutePath, "utf8")
    const parsed = parseCardFile(rawMarkdown)
    sources.push({
      absolutePath,
      relativePath,
      isCurated: false,
      frontmatter: parsed.frontmatter,
      rawMarkdown,
      bodyMarkdown: parsed.bodyMarkdown,
    })
  }

  const sorted = sources.sort((left, right) => {
    const moduleLeft = left.frontmatter.module ?? ""
    const moduleRight = right.frontmatter.module ?? ""
    return (
      moduleLeft.localeCompare(moduleRight, "zh-Hans-CN") ||
      left.frontmatter.cardTitle.localeCompare(
        right.frontmatter.cardTitle,
        "zh-Hans-CN"
      ) ||
      left.relativePath.localeCompare(right.relativePath, "zh-Hans-CN")
    )
  })

  return limit === null ? sorted : sorted.slice(0, limit)
}

function highlightCode(code: string, language: string | null): string {
  if (language && hljs.getLanguage(language)) {
    return hljs.highlight(code, { language }).value
  }

  return hljs.highlightAuto(code).value
}

async function loadHighlightThemeCss(): Promise<string> {
  return await readFile(HIGHLIGHT_THEME_PATH, "utf8")
}

async function renderBodyHtml(markdown: string): Promise<string> {
  if (!markdown.trim()) {
    return "<p><em>No answer content.</em></p>"
  }

  marked.use({
    renderer: {
      code({ text, lang }: Tokens.Code): string {
        const language = typeof lang === "string" ? lang : ""
        const highlighted = highlightCode(text, language || null)
        const languageClass = language ? ` language-${escapeHtml(language)}` : ""
        return `<pre><code class="hljs${languageClass}">${highlighted}</code></pre>`
      },
    },
  })

  return await marked.parse(markdown)
}

function buildMeta(card: CardSource): string {
  const chunks = [
    card.frontmatter.module,
    card.frontmatter.knowledgeType,
    card.frontmatter.difficulty,
    card.frontmatter.importance,
    card.frontmatter.cardTotal && card.frontmatter.cardTotal > 1
      ? `${card.frontmatter.cardIndex ?? 1}/${card.frontmatter.cardTotal}`
      : null,
    card.isCurated ? "curated" : null,
    card.frontmatter.warnings.length > 0 ? `${card.frontmatter.warnings.length} warning` : null,
  ].filter((value): value is string => Boolean(value))

  return escapeHtml(chunks.join(" · "))
}

function buildTags(card: CardSource): string[] {
  const tags = [IMPORT_TAG]
  const moduleTag = slugify(card.frontmatter.module)
  const typeTag = slugify(card.frontmatter.knowledgeType)
  const difficultyTag = slugify(card.frontmatter.difficulty)
  const importanceTag = slugify(card.frontmatter.importance)

  if (moduleTag) {
    tags.push(`module::${moduleTag}`)
  }
  if (typeTag) {
    tags.push(`type::${typeTag}`)
  }
  if (difficultyTag) {
    tags.push(`difficulty::${difficultyTag}`)
  }
  if (importanceTag) {
    tags.push(`importance::${importanceTag}`)
  }
  if (card.isCurated) {
    tags.push("curated")
  }
  if (card.bodyMarkdown.includes("```")) {
    tags.push("has-code")
  }
  for (const warning of card.frontmatter.warnings) {
    const warningTag = slugify(warning)
    if (warningTag) {
      tags.push(`warning::${warningTag}`)
    }
  }

  return [...new Set(tags)]
}

async function buildNotes(
  cards: CardSource[],
  deckName: string,
  modelName: string
): Promise<AnkiNote[]> {
  const notes: AnkiNote[] = []

  for (const card of cards) {
    const footerWarnings =
      card.frontmatter.warnings.length > 0
        ? card.frontmatter.warnings.join(", ")
        : ""

    notes.push({
      deckName,
      modelName,
      fields: {
        CardID: card.frontmatter.cardId,
        Title: card.frontmatter.cardTitle || "(Untitled)",
        Meta: buildMeta(card),
        BodyHTML: await renderBodyHtml(card.bodyMarkdown),
        SourceMD: card.bodyMarkdown,
        SourceURL: card.frontmatter.sourceUrl ?? "",
        RelativePath: card.relativePath,
        Warnings: footerWarnings,
      },
      tags: buildTags(card),
    })
  }

  return notes
}

async function invokeAnki<T>(
  action: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const response = await fetch(ANKI_CONNECT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action,
      version: 6,
      params,
    }),
  })

  if (!response.ok) {
    throw new Error(`AnkiConnect HTTP ${response.status}`)
  }

  const payload = (await response.json()) as AnkiResponse<T>
  if (payload.error) {
    throw new Error(`${action} failed: ${payload.error}`)
  }

  return payload.result
}

async function ensureDeck(deckName: string): Promise<void> {
  await invokeAnki("createDeck", { deck: deckName })
}

async function ensureModel(modelName: string): Promise<void> {
  const modelNames = await invokeAnki<string[]>("modelNames")
  const highlightThemeCss = await loadHighlightThemeCss()

  const css = `
.card {
  font-family: "Iowan Old Style", "Palatino Linotype", serif;
  font-size: 18px;
  text-align: left;
  color: #1f2933;
  background: #f7f3ea;
  margin: 0;
}

.wrap {
  max-width: 820px;
  margin: 0 auto;
  padding: 22px 24px 28px;
}

.title {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 10px;
}

.meta {
  color: #55606d;
  font-size: 0.95rem;
  margin-bottom: 18px;
}

.prompt {
  display: inline-block;
  padding: 6px 10px;
  background: #e7dcc4;
  color: #4c3f2a;
  border-radius: 999px;
  font-size: 0.9rem;
}

#answer {
  border: 0;
  border-top: 1px solid #d6c8ab;
  margin: 18px 0 20px;
}

.prose {
  line-height: 1.7;
}

.prose h1,
.prose h2,
.prose h3 {
  line-height: 1.35;
  margin: 1.2em 0 0.55em;
}

.prose p,
.prose ul,
.prose ol,
.prose blockquote {
  margin: 0.75em 0;
}

.prose ul,
.prose ol {
  padding-left: 1.4em;
}

.prose code {
  font-family: "SFMono-Regular", Menlo, monospace;
  font-size: 0.92em;
  background: #efe7d7;
  padding: 0.1em 0.3em;
  border-radius: 4px;
}

.prose pre {
  margin: 0.9em 0;
}

.prose pre code:not(.hljs) {
  background: transparent;
  padding: 0;
  color: inherit;
}

.prose .hljs {
  display: block;
  overflow-x: auto;
  padding: 14px 16px;
  border-radius: 12px;
  font-family: "SFMono-Regular", Menlo, monospace;
  font-size: 0.92em;
}

.footer {
  margin-top: 22px;
  color: #6b7280;
  font-size: 0.9rem;
}

.footer a {
  color: #0f766e;
}

.warning {
  margin-top: 8px;
  color: #8a4b08;
}

${highlightThemeCss}
`.trim()

  const templates = {
    Knowledge: {
      Front: `
<div class="wrap">
  <div class="title">{{Title}}</div>
  <div class="meta">{{Meta}}</div>
  <div class="prompt">先回忆关键答案，再翻面。</div>
</div>
      `.trim(),
      Back: `
<div class="wrap">
  {{FrontSide}}
  <hr id="answer">
  <div class="prose">{{BodyHTML}}</div>
  <div class="footer">
    <div>{{RelativePath}}</div>
    {{#SourceURL}}<div><a href="{{SourceURL}}">Open in Notion</a></div>{{/SourceURL}}
    {{#Warnings}}<div class="warning">Warnings: {{Warnings}}</div>{{/Warnings}}
  </div>
</div>
      `.trim(),
    },
  }

  if (!modelNames.includes(modelName)) {
    await invokeAnki("createModel", {
      modelName,
      inOrderFields: [
        "CardID",
        "Title",
        "Meta",
        "BodyHTML",
        "SourceMD",
        "SourceURL",
        "RelativePath",
        "Warnings",
      ],
      css,
      cardTemplates: [
        {
          Name: "Knowledge",
          Front: templates.Knowledge.Front,
          Back: templates.Knowledge.Back,
        },
      ],
    })
    return
  }

  await invokeAnki("updateModelTemplates", {
    model: {
      name: modelName,
      templates: {
        Knowledge: {
          Front: templates.Knowledge.Front,
          Back: templates.Knowledge.Back,
        },
      },
    },
  })

  await invokeAnki("updateModelStyling", {
    model: {
      name: modelName,
      css,
    },
  })
}

async function getExistingNotesByCardId(): Promise<Map<string, number>> {
  const noteIds = await invokeAnki<number[]>("findNotes", {
    query: `tag:${IMPORT_TAG}`,
  })

  if (noteIds.length === 0) {
    return new Map()
  }

  const notesInfo = await invokeAnki<Array<{ noteId: number; fields: Record<string, { value: string }> }>>(
    "notesInfo",
    { notes: noteIds }
  )

  const map = new Map<string, number>()
  for (const info of notesInfo) {
    const cardId = info.fields["CardID"]?.value
    if (cardId) {
      map.set(cardId, info.noteId)
    }
  }
  return map
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  const cards = await loadCardSources(args.cardsDir, args.limit)

  if (cards.length === 0) {
    throw new Error("No card markdown files found to import")
  }

  const notes = await buildNotes(cards, args.deckName, args.modelName)
  let noteIds: Array<number | null> = notes.map(() => null)

  if (!args.dryRun) {
    await ensureDeck(args.deckName)
    await ensureModel(args.modelName)

    // 用 update+add 代替全删重建，保留复习进度
    const existingMap = await getExistingNotesByCardId()

    const toAdd: AnkiNote[] = []
    const toAddIndices: number[] = []
    const toUpdate: Array<{ noteId: number; index: number; note: AnkiNote }> = []

    for (let i = 0; i < notes.length; i++) {
      const cardId = notes[i].fields["CardID"]
      const existingNoteId = existingMap.get(cardId)
      if (existingNoteId != null) {
        toUpdate.push({ noteId: existingNoteId, index: i, note: notes[i] })
      } else {
        toAdd.push(notes[i])
        toAddIndices.push(i)
      }
    }

    // 更新已有卡片（保留复习进度）
    for (const { noteId, index, note } of toUpdate) {
      await invokeAnki("updateNote", {
        note: { id: noteId, fields: note.fields, tags: note.tags },
      })
      noteIds[index] = noteId
    }

    // 只新增真正新的卡片
    if (toAdd.length > 0) {
      const newIds = await invokeAnki<Array<number | null>>("addNotes", { notes: toAdd })
      for (let i = 0; i < toAddIndices.length; i++) {
        noteIds[toAddIndices[i]] = newIds[i]
      }
    }

    console.error(`Updated: ${toUpdate.length}, Added: ${toAdd.length}`)
  }

  const summary: SummaryItem[] = cards.map((card, index) => ({
    noteId: noteIds[index] ?? null,
    cardId: card.frontmatter.cardId,
    title: card.frontmatter.cardTitle,
    module: card.frontmatter.module,
    warnings: card.frontmatter.warnings,
    relativePath: card.relativePath,
    curated: card.isCurated,
    sourceUrl: card.frontmatter.sourceUrl,
  }))

  await writeFile(args.summaryFile, JSON.stringify(summary, null, 2), "utf8")

  console.log(
    JSON.stringify(
      {
        deck: args.deckName,
        model: args.modelName,
        dryRun: args.dryRun,
        imported: summary.length,
        curatedCount: summary.filter(item => item.curated).length,
        summaryFile: args.summaryFile,
      },
      null,
      2
    )
  )
}

await main()
