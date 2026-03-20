import { readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import process from "node:process"
import hljs from "highlight.js"
import { marked, type Tokens } from "marked"

const EXPORT_FILE = path.resolve(process.cwd(), "output", "notion-full.json")
const PREVIEW_SUMMARY_FILE = path.resolve(
  process.cwd(),
  "output",
  "anki-preview-summary.json"
)
const ANKI_CONNECT_URL = "http://127.0.0.1:8765"
const PREVIEW_DECK = "Frontend::Preview"
const PREVIEW_MODEL = "FE Note Preview"
const PREVIEW_TAG = "preview::notion-import"
const require = createRequire(import.meta.url)
const HIGHLIGHT_THEME_PATH = require.resolve(
  "highlight.js/styles/atom-one-dark.css"
)
const SAMPLE_TITLES = [
  "简单介绍一下redux",
  "手写Omit",
  "手写apply",
  "执行上下文",
  "如何优化webpack配置提升页面性能",
  "什么是process.nextTick()；与setTimeout(0)的区别",
]

type ExportPage = {
  id: string
  title: string
  url: string
  markdown: string
  properties: Record<
    string,
    {
      value: string | string[] | null
    }
  >
}

type ExportFile = {
  dataSources: Array<{
    pages: ExportPage[]
  }>
}

type AnkiResponse<T> = {
  result: T
  error: string | null
}

type PreviewNote = {
  deckName: string
  modelName: string
  fields: Record<string, string>
  tags: string[]
}

marked.use({
  gfm: true,
  breaks: false,
})

function highlightCode(code: string, language: string | null): string {
  if (language && hljs.getLanguage(language)) {
    return hljs.highlight(code, { language }).value
  }

  return hljs.highlightAuto(code).value
}

async function loadHighlightThemeCss(): Promise<string> {
  return await readFile(HIGHLIGHT_THEME_PATH, "utf8")
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

function slugify(value: string | null): string | null {
  if (!value) {
    return null
  }

  return value
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, "-")
    .replaceAll(/^-+|-+$/g, "")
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
  max-width: 780px;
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
.prose blockquote,
.prose details {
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

.prose details {
  border: 1px solid #dbcdb1;
  border-radius: 10px;
  padding: 10px 12px;
  background: #fbf8f2;
}

.prose summary {
  cursor: pointer;
  font-weight: 600;
}

.footer {
  margin-top: 22px;
  color: #6b7280;
  font-size: 0.9rem;
}

.footer a {
  color: #0f766e;
}

${highlightThemeCss}
`.trim()

  const templates = {
    Preview: {
      Front: `
<div class="wrap">
  <div class="title">{{Title}}</div>
  <div class="meta">{{Meta}}</div>
  <div class="prompt">先回忆核心要点，再翻面。</div>
</div>
      `.trim(),
      Back: `
<div class="wrap">
  {{FrontSide}}
  <hr id="answer">
  <div class="prose">{{BodyHTML}}</div>
  <div class="footer"><a href="{{NotionURL}}">Open in Notion</a></div>
</div>
      `.trim(),
    },
  }

  if (!modelNames.includes(modelName)) {
    await invokeAnki("createModel", {
      modelName,
      inOrderFields: [
        "NotionID",
        "Title",
        "Meta",
        "BodyHTML",
        "SourceMD",
        "NotionURL",
      ],
      css,
      cardTemplates: [
        {
          Name: "Preview",
          Front: templates.Preview.Front,
          Back: templates.Preview.Back,
        },
      ],
    })
    return
  }

  await invokeAnki("updateModelTemplates", {
    model: {
      name: modelName,
      templates: {
        Preview: {
          Front: templates.Preview.Front,
          Back: templates.Preview.Back,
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

function readProperty(page: ExportPage, propertyName: string): string | null {
  const value = page.properties[propertyName]?.value
  if (typeof value === "string") {
    return value
  }

  return null
}

function buildMeta(page: ExportPage): string {
  const chunks = [
    readProperty(page, "知识类型"),
    readProperty(page, "模块"),
    readProperty(page, "知识难度"),
    readProperty(page, "知识重要程度"),
    `${page.markdown.length} chars`,
    page.markdown.includes("```") ? "has code" : null,
    page.markdown.length > 1200 ? "possibly too long" : null,
  ].filter((value): value is string => Boolean(value))

  return escapeHtml(chunks.join(" · "))
}

async function renderBodyHtml(markdown: string): Promise<string> {
  if (!markdown.trim()) {
    return "<p><em>No body content in Notion.</em></p>"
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

function buildTags(page: ExportPage): string[] {
  const tags = [PREVIEW_TAG]
  const moduleTag = slugify(readProperty(page, "模块"))
  const typeTag = slugify(readProperty(page, "知识类型"))
  const difficultyTag = slugify(readProperty(page, "知识难度"))
  const importanceTag = slugify(readProperty(page, "知识重要程度"))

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
  if (page.markdown.includes("```")) {
    tags.push("has-code")
  }
  if (page.markdown.length > 1200) {
    tags.push("preview::too-long")
  }

  return tags
}

async function buildPreviewNotes(pages: ExportPage[]): Promise<PreviewNote[]> {
  const notes: PreviewNote[] = []

  for (const page of pages) {
    notes.push({
      deckName: PREVIEW_DECK,
      modelName: PREVIEW_MODEL,
      fields: {
        NotionID: page.id,
        Title: page.title || "(Untitled)",
        Meta: buildMeta(page),
        BodyHTML: await renderBodyHtml(page.markdown),
        SourceMD: page.markdown,
        NotionURL: page.url,
      },
      tags: buildTags(page),
    })
  }

  return notes
}

async function deleteExistingPreviewNotes(): Promise<void> {
  const noteIds = await invokeAnki<number[]>("findNotes", {
    query: `tag:${PREVIEW_TAG}`,
  })

  if (noteIds.length === 0) {
    return
  }

  await invokeAnki("deleteNotes", { notes: noteIds })
}

async function main(): Promise<void> {
  const raw = await readFile(EXPORT_FILE, "utf8")
  const data = JSON.parse(raw) as ExportFile
  const pages = data.dataSources[0]?.pages ?? []

  const selectedPages = SAMPLE_TITLES.map(title =>
    pages.find(page => page.title === title)
  ).filter((page): page is ExportPage => Boolean(page))

  if (selectedPages.length !== SAMPLE_TITLES.length) {
    const foundTitles = new Set(selectedPages.map(page => page.title))
    const missingTitles = SAMPLE_TITLES.filter(title => !foundTitles.has(title))
    throw new Error(`Missing pages in export: ${missingTitles.join(", ")}`)
  }

  await ensureDeck(PREVIEW_DECK)
  await ensureModel(PREVIEW_MODEL)
  await deleteExistingPreviewNotes()

  const notes = await buildPreviewNotes(selectedPages)
  const noteIds = await invokeAnki<Array<number | null>>("addNotes", {
    notes,
  })

  const summary = selectedPages.map((page, index) => ({
    noteId: noteIds[index],
    title: page.title,
    markdownLength: page.markdown.length,
    knowledgeType: readProperty(page, "知识类型"),
    module: readProperty(page, "模块"),
    hasCode: page.markdown.includes("```"),
    url: page.url,
  }))

  await writeFile(PREVIEW_SUMMARY_FILE, JSON.stringify(summary, null, 2), "utf8")

  console.log(
    JSON.stringify(
      {
        deck: PREVIEW_DECK,
        model: PREVIEW_MODEL,
        imported: summary.length,
        summaryFile: PREVIEW_SUMMARY_FILE,
        notes: summary,
      },
      null,
      2
    )
  )
}

main().catch(error => {
  if (error instanceof Error) {
    console.error(error.message)
  } else {
    console.error(error)
  }
  process.exit(1)
})
