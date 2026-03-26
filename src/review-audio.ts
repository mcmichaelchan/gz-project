import "dotenv/config"

import { randomUUID } from "node:crypto"
import { spawn } from "node:child_process"
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import process from "node:process"

const DEFAULT_SUMMARY_FILE = path.resolve(
  process.cwd(),
  "output",
  "anki-staging-summary.json"
)
const DEFAULT_OUTPUT_DIR = path.resolve(process.cwd(), "output", "review-audio")
const DEFAULT_TTS_ENDPOINT =
  "https://openspeech.bytedance.com/api/v3/tts/unidirectional/sse"
const DEFAULT_RESOURCE_ID = "seed-tts-1.0"
const DEFAULT_SPEAKER = "zh_female_shuangkuaisisi_moon_bigtts"
const DEFAULT_SAMPLE_RATE = 24000
const DEFAULT_PAUSE_MS = 5000

type Args = {
  summaryFile: string
  outputDir: string
  selectedThemes: string[] | null
  listThemes: boolean
  synthesize: boolean
  overwrite: boolean
  pauseMs: number
  limit: number | null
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

type CardRecord = {
  summary: SummaryItem
  absolutePath: string
  relativePath: string
  frontmatter: FrontmatterData
  bodyMarkdown: string
}

type ThemeConfig = {
  id: string
  title: string
  description: string
  match: (card: CardRecord) => boolean
}

type AudioSegment =
  | {
      kind: "speech"
      label: string
      text: string
      fileName: string
    }
  | {
      kind: "pause"
      durationMs: number
      fileName: string
    }

type ThemeBundle = {
  theme: ThemeConfig
  cards: CardRecord[]
  segments: AudioSegment[]
  scriptText: string
  scriptMarkdown: string
}

type TtsConfig = {
  endpoint: string
  appId: string
  accessKey: string
  resourceId: string
  speaker: string
  sampleRate: number
  speechRate: number
}

function parseArgs(argv: string[]): Args {
  let summaryFile = DEFAULT_SUMMARY_FILE
  let outputDir = DEFAULT_OUTPUT_DIR
  let selectedThemes: string[] | null = null
  let listThemes = false
  let synthesize = false
  let overwrite = false
  let pauseMs = DEFAULT_PAUSE_MS
  let limit: number | null = null

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]

    if (token === "--") {
      continue
    }

    if (token === "--summary-file") {
      summaryFile = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }

    if (token === "--output-dir") {
      outputDir = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }

    if (token === "--theme") {
      const value = argv[index + 1] ?? ""
      const tokens = value
        .split(",")
        .map(item => item.trim())
        .filter(Boolean)
      selectedThemes = [...(selectedThemes ?? []), ...tokens]
      index += 1
      continue
    }

    if (token === "--list-themes") {
      listThemes = true
      continue
    }

    if (token === "--synthesize") {
      synthesize = true
      continue
    }

    if (token === "--overwrite") {
      overwrite = true
      continue
    }

    if (token === "--pause-ms") {
      const parsed = Number(argv[index + 1] ?? "")
      pauseMs = Number.isFinite(parsed) && parsed >= 0 ? parsed : pauseMs
      index += 1
      continue
    }

    if (token === "--limit") {
      const parsed = Number(argv[index + 1] ?? "")
      limit = Number.isInteger(parsed) && parsed > 0 ? parsed : null
      index += 1
      continue
    }
  }

  return {
    summaryFile,
    outputDir,
    selectedThemes,
    listThemes,
    synthesize,
    overwrite,
    pauseMs,
    limit,
  }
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

  const endIndex = content.indexOf("\n---\n", 4)
  if (endIndex === -1) {
    throw new Error("Card file frontmatter is not terminated")
  }

  const rawFrontmatter = content.slice(4, endIndex)
  const bodyMarkdown = content.slice(endIndex + 5).trim()
  const data: Record<string, unknown> = {}

  for (const line of rawFrontmatter.split("\n")) {
    const separatorIndex = line.indexOf(":")
    if (separatorIndex === -1) {
      continue
    }

    const key = line.slice(0, separatorIndex).trim()
    const rawValue = line.slice(separatorIndex + 1)
    data[key] = parseScalar(rawValue)
  }

  return {
    frontmatter: normalizeFrontmatter(data),
    bodyMarkdown,
  }
}

function buildThemeConfigs(): ThemeConfig[] {
  return [
    {
      id: "code",
      title: "代码题",
      description: "所有 knowledge_type=编程 的卡片，答案只播报思路，不读代码。",
      match: card => card.frontmatter.knowledgeType === "编程",
    },
    {
      id: "react",
      title: "React",
      description: "React 概念、高频问答、渲染和并发相关卡片。",
      match: card => card.frontmatter.module === "react",
    },
    {
      id: "performance",
      title: "性能优化",
      description: "性能指标、白屏、长列表、渲染和加载优化。",
      match: card => card.frontmatter.module === "性能优化",
    },
    {
      id: "engineering",
      title: "工程化",
      description: "工程化与 webpack 构建、发布治理、监控与稳定性。",
      match: card =>
        card.frontmatter.module === "工程化" ||
        card.frontmatter.module === "webpack",
    },
    {
      id: "network-browser",
      title: "网络与浏览器",
      description: "浏览器、网络协议、安全、缓存与鉴权。",
      match: card => card.frontmatter.module === "网络/浏览器",
    },
    {
      id: "javascript",
      title: "JavaScript",
      description: "JS 概念题，不包含编程题。",
      match: card =>
        card.frontmatter.module === "JS" &&
        card.frontmatter.knowledgeType !== "编程",
    },
    {
      id: "typescript",
      title: "TypeScript",
      description: "TS 核心概念题，不包含编程题。",
      match: card =>
        card.frontmatter.module === "ts" &&
        card.frontmatter.knowledgeType !== "编程",
    },
    {
      id: "css",
      title: "CSS",
      description: "CSS 概念题，不包含编程题。",
      match: card =>
        card.frontmatter.module === "css" &&
        card.frontmatter.knowledgeType !== "编程",
    },
    {
      id: "html",
      title: "HTML",
      description: "HTML 主题卡片。",
      match: card => card.frontmatter.module === "html",
    },
    {
      id: "node",
      title: "Node",
      description: "Node 概念题，不包含编程题。",
      match: card =>
        card.frontmatter.module === "node" &&
        card.frontmatter.knowledgeType !== "编程",
    },
    {
      id: "testing",
      title: "测试",
      description: "测试分层、工具选型和 mock 相关卡片。",
      match: card => card.frontmatter.module === "测试",
    },
  ]
}

function cleanInlineMarkdown(value: string): string {
  return value
    .replaceAll(/!\[[^\]]*]\([^)]+\)/g, " ")
    .replaceAll(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replaceAll(/`([^`]+)`/g, "$1")
    .replaceAll(/\*\*([^*]+)\*\*/g, "$1")
    .replaceAll(/\*([^*]+)\*/g, "$1")
    .replaceAll(/__([^_]+)__/g, "$1")
    .replaceAll(/_([^_]+)_/g, "$1")
    .replaceAll(/~~([^~]+)~~/g, "$1")
    .replaceAll(/<[^>]+>/g, " ")
    .replaceAll(/&nbsp;/g, " ")
    .replaceAll(/\s+/g, " ")
    .trim()
}

function stripCodeFences(markdown: string): string {
  return markdown.replaceAll(/```[\s\S]*?```/g, "\n")
}

function dedupeLines(lines: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const line of lines) {
    if (seen.has(line)) {
      continue
    }

    seen.add(line)
    result.push(line)
  }

  return result
}

function extractSpeechLines(markdown: string): string[] {
  const raw = stripCodeFences(markdown)
  const lines = raw.split("\n")
  const result: string[] = []

  for (const line of lines) {
    let normalized = line.trim()
    if (!normalized) {
      continue
    }

    normalized = normalized
      .replaceAll(/^#{1,6}\s*/g, "")
      .replaceAll(/^>\s*/g, "")
      .replaceAll(/^[-*+]\s*/g, "")
      .replaceAll(/^\d+\.\s*/g, "")
      .replaceAll(/^-\s+\[[ xX]\]\s*/g, "")

    normalized = cleanInlineMarkdown(normalized)
    if (!normalized) {
      continue
    }

    result.push(normalized)
  }

  return dedupeLines(result)
}

function stripLeadingTitle(lines: string[], title: string): string[] {
  const normalizedTitle = cleanInlineMarkdown(title)
  return lines.filter(line => line !== normalizedTitle)
}

function joinWithBudget(lines: string[], maxChars: number, maxLines: number): string {
  const picked: string[] = []
  let currentLength = 0

  for (const line of lines) {
    if (picked.length >= maxLines) {
      break
    }

    const nextLength = currentLength + line.length
    if (picked.length > 0 && nextLength > maxChars) {
      break
    }

    picked.push(line)
    currentLength = nextLength
  }

  return picked.join("；")
}

function buildProgrammingAnswer(card: CardRecord): string {
  const lines = stripLeadingTitle(
    extractSpeechLines(card.bodyMarkdown),
    card.frontmatter.cardTitle
  ).filter(line => !/^简要的.+步骤$/.test(line))

  const summary = joinWithBudget(lines, 220, 5)
  if (!summary) {
    return "这道题的思路是：先明确输入输出，再拆成关键步骤实现，最后处理边界条件和异常情况。"
  }

  return `这道题的思路是：${summary}。`
}

function buildMemoryAnswer(card: CardRecord): string {
  const lines = stripLeadingTitle(
    extractSpeechLines(card.bodyMarkdown),
    card.frontmatter.cardTitle
  )

  const summary = joinWithBudget(lines, 360, 8)
  if (!summary) {
    return "这张卡内容较短，复习时可以重点回忆它的定义、适用场景和常见追问。"
  }

  return `${summary}。`
}

function moduleOrder(moduleName: string | null): number {
  const order = [
    "算法",
    "JS",
    "ts",
    "css",
    "html",
    "react",
    "node",
    "webpack",
    "性能优化",
    "工程化",
    "网络/浏览器",
    "测试",
  ]
  const index = order.indexOf(moduleName ?? "")
  return index === -1 ? order.length : index
}

function importanceRank(importance: string | null): number {
  switch (importance) {
    case "3-important":
      return 3
    case "2-normal":
      return 2
    case "1-nice to have":
      return 1
    default:
      return 0
  }
}

function compareCards(left: CardRecord, right: CardRecord): number {
  return (
    importanceRank(right.frontmatter.importance) -
      importanceRank(left.frontmatter.importance) ||
    moduleOrder(left.frontmatter.module) - moduleOrder(right.frontmatter.module) ||
    left.frontmatter.cardTitle.localeCompare(
      right.frontmatter.cardTitle,
      "zh-Hans-CN"
    ) ||
    left.relativePath.localeCompare(right.relativePath, "zh-Hans-CN")
  )
}

function buildQuestionText(
  card: CardRecord,
  index: number,
  themeId: string
): string {
  const modulePrefix =
    themeId === "code" && card.frontmatter.module
      ? `${card.frontmatter.module} 模块。`
      : ""
  return `问题 ${index}。${modulePrefix}${cleanInlineMarkdown(
    card.frontmatter.cardTitle
  )}。`
}

function buildAnswerText(card: CardRecord, index: number): string {
  if (card.frontmatter.knowledgeType === "编程") {
    return `思路 ${index}。${buildProgrammingAnswer(card)}`
  }

  return `答案 ${index}。${buildMemoryAnswer(card)}`
}

function buildThemeBundle(
  theme: ThemeConfig,
  cards: CardRecord[],
  pauseMs: number
): ThemeBundle {
  const orderedCards = [...cards].sort(compareCards)
  const segments: AudioSegment[] = []
  const scriptLines: string[] = []
  const markdownLines: string[] = [
    `# ${theme.title} 复习音频脚本`,
    "",
    `- 主题 ID：\`${theme.id}\``,
    `- 卡片数：${orderedCards.length}`,
    `- 播放结构：问题 -> 等待 ${pauseMs / 1000} 秒 -> 答案/思路 -> 等待 ${pauseMs / 1000} 秒`,
    "",
  ]

  orderedCards.forEach((card, index) => {
    const displayIndex = index + 1
    const questionText = buildQuestionText(card, displayIndex, theme.id)
    const answerText = buildAnswerText(card, displayIndex)

    segments.push({
      kind: "speech",
      label: `question-${displayIndex}`,
      text: questionText,
      fileName: `${String(displayIndex).padStart(4, "0")}-question.mp3`,
    })
    segments.push({
      kind: "pause",
      durationMs: pauseMs,
      fileName: "pause-5s.mp3",
    })
    segments.push({
      kind: "speech",
      label: `answer-${displayIndex}`,
      text: answerText,
      fileName: `${String(displayIndex).padStart(4, "0")}-answer.mp3`,
    })

    if (displayIndex < orderedCards.length) {
      segments.push({
        kind: "pause",
        durationMs: pauseMs,
        fileName: "pause-5s.mp3",
      })
    }

    scriptLines.push(questionText, `[停顿 ${pauseMs}ms]`, answerText)
    if (displayIndex < orderedCards.length) {
      scriptLines.push(`[停顿 ${pauseMs}ms]`, "")
    }

    markdownLines.push(`## 卡片 ${displayIndex}`, "")
    markdownLines.push(`- 标题：${card.frontmatter.cardTitle}`)
    markdownLines.push(
      `- 模块：${card.frontmatter.module ?? "未知"} / 类型：${
        card.frontmatter.knowledgeType ?? "未知"
      }`
    )
    markdownLines.push("", questionText, "", `[停顿 ${pauseMs}ms]`, "", answerText, "")

    if (displayIndex < orderedCards.length) {
      markdownLines.push(`[停顿 ${pauseMs}ms]`, "")
    }
  })

  return {
    theme,
    cards: orderedCards,
    segments,
    scriptText: scriptLines.join("\n"),
    scriptMarkdown: markdownLines.join("\n"),
  }
}

async function loadSummary(summaryFile: string): Promise<SummaryItem[]> {
  const raw = await readFile(summaryFile, "utf8")
  return JSON.parse(raw) as SummaryItem[]
}

async function loadCards(summaryItems: SummaryItem[]): Promise<CardRecord[]> {
  const cards: CardRecord[] = []

  for (const item of summaryItems) {
    const rootDir = item.curated ? "cards-curated" : "cards"
    const absolutePath = path.resolve(process.cwd(), rootDir, item.relativePath)
    const rawMarkdown = await readFile(absolutePath, "utf8")
    const parsed = parseCardFile(rawMarkdown)

    cards.push({
      summary: item,
      absolutePath,
      relativePath: item.relativePath,
      frontmatter: parsed.frontmatter,
      bodyMarkdown: parsed.bodyMarkdown,
    })
  }

  return cards
}

async function ensureDir(targetDir: string): Promise<void> {
  await mkdir(targetDir, { recursive: true })
}

async function writeThemeBundle(
  bundle: ThemeBundle,
  outputDir: string
): Promise<void> {
  const themeDir = path.join(outputDir, bundle.theme.id)
  const scriptDir = path.join(themeDir, "script")
  const audioDir = path.join(themeDir, "audio")

  await ensureDir(scriptDir)
  await ensureDir(audioDir)

  const manifest = {
    theme: bundle.theme.id,
    title: bundle.theme.title,
    description: bundle.theme.description,
    cardCount: bundle.cards.length,
    audioPattern: "question -> 5s pause -> answer -> 5s pause",
    cards: bundle.cards.map(card => ({
      cardId: card.frontmatter.cardId,
      title: card.frontmatter.cardTitle,
      module: card.frontmatter.module,
      knowledgeType: card.frontmatter.knowledgeType,
      relativePath: card.relativePath,
      curated: card.summary.curated,
    })),
    segments: bundle.segments,
    scriptTextFile: path.join("script", `${bundle.theme.id}.txt`),
    scriptMarkdownFile: path.join("script", `${bundle.theme.id}.md`),
    finalAudioFile: path.join("audio", `${bundle.theme.id}.mp3`),
  }

  await writeFile(
    path.join(scriptDir, `${bundle.theme.id}.txt`),
    bundle.scriptText,
    "utf8"
  )
  await writeFile(
    path.join(scriptDir, `${bundle.theme.id}.md`),
    bundle.scriptMarkdown,
    "utf8"
  )
  await writeFile(
    path.join(themeDir, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf8"
  )
}

function readEnvValue(keys: string[]): string | null {
  for (const key of keys) {
    const value = process.env[key]
    if (typeof value === "string" && value.trim()) {
      return value.trim()
    }
  }

  return null
}

function looksLikePlaceholder(value: string): boolean {
  return (
    value.includes("火山引擎") ||
    value === "your-access-key" ||
    value === "123456789" ||
    value === "VOLCENGINE_ACCESS_ID" ||
    value === "VOLCENGINE_SECRET"
  )
}

function resolveTtsConfig(): TtsConfig {
  const appId = readEnvValue([
    "VOLCENGINE_TTS_APP_ID",
    "VOLCENGINE_APP_ID",
    "VOLCENGINE_ACCESS_ID",
  ])
  const accessKey = readEnvValue([
    "VOLCENGINE_TTS_ACCESS_KEY",
    "VOLCENGINE_TTS_TOKEN",
    "VOLCENGINE_ACCESS_KEY",
    "VOLCENGINE_SECRET",
  ])

  if (
    !appId ||
    !accessKey ||
    looksLikePlaceholder(appId) ||
    looksLikePlaceholder(accessKey) ||
    appId === accessKey
  ) {
    throw new Error(
      [
        "Missing valid TTS credentials.",
        "Expected env vars from tts.md style auth, for example:",
        "- VOLCENGINE_TTS_APP_ID",
        "- VOLCENGINE_TTS_ACCESS_KEY",
        "The current .env still contains placeholder-style values, so real synthesis is blocked.",
      ].join("\n")
    )
  }

  const resourceId =
    readEnvValue(["VOLCENGINE_TTS_RESOURCE_ID"]) ?? DEFAULT_RESOURCE_ID
  const speaker =
    readEnvValue(["VOLCENGINE_TTS_SPEAKER"]) ?? DEFAULT_SPEAKER
  const sampleRateRaw =
    readEnvValue(["VOLCENGINE_TTS_SAMPLE_RATE"]) ?? String(DEFAULT_SAMPLE_RATE)
  const speechRateRaw =
    readEnvValue(["VOLCENGINE_TTS_SPEECH_RATE"]) ?? "0"

  const sampleRate = Number(sampleRateRaw)
  const speechRate = Number(speechRateRaw)

  return {
    endpoint: DEFAULT_TTS_ENDPOINT,
    appId,
    accessKey,
    resourceId,
    speaker,
    sampleRate: Number.isFinite(sampleRate) ? sampleRate : DEFAULT_SAMPLE_RATE,
    speechRate: Number.isFinite(speechRate) ? speechRate : 0,
  }
}

async function synthesizeSseSegment(
  text: string,
  outputFile: string,
  tts: TtsConfig
): Promise<void> {
  const response = await fetch(tts.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-App-Id": tts.appId,
      "X-Api-Access-Key": tts.accessKey,
      "X-Api-Resource-Id": tts.resourceId,
      "X-Api-Request-Id": randomUUID(),
    },
    body: JSON.stringify({
      user: {
        uid: "gz-project-review-audio",
      },
      req_params: {
        text,
        speaker: tts.speaker,
        audio_params: {
          format: "mp3",
          sample_rate: tts.sampleRate,
          speech_rate: tts.speechRate,
        },
        additions: JSON.stringify({
          disable_markdown_filter: true,
          explicit_language: "zh-cn",
        }),
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`TTS HTTP ${response.status}: ${await response.text()}`)
  }

  if (!response.body) {
    throw new Error("TTS response body is empty")
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder("utf8")
  const chunks: Buffer[] = []
  let buffer = ""

  function consumeBlock(block: string): void {
    const lines = block
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
    const dataLines = lines
      .filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).trim())

    if (dataLines.length === 0) {
      return
    }

    const payload = JSON.parse(dataLines.join("\n")) as {
      code?: number
      message?: string
      data?: string | null
    }

    if (
      typeof payload.code === "number" &&
      payload.code !== 0 &&
      payload.code !== 20000000
    ) {
      throw new Error(
        `TTS failed with code ${payload.code}: ${payload.message ?? ""}`.trim()
      )
    }

    if (typeof payload.data === "string" && payload.data.length > 0) {
      chunks.push(Buffer.from(payload.data, "base64"))
    }
  }

  while (true) {
    const { done, value } = await reader.read()
    buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done })

    let separatorIndex = buffer.search(/\r?\n\r?\n/)
    while (separatorIndex !== -1) {
      const match = buffer.match(/\r?\n\r?\n/)
      const separatorLength = match ? match[0].length : 2
      const block = buffer.slice(0, separatorIndex)
      buffer = buffer.slice(separatorIndex + separatorLength)
      consumeBlock(block)
      separatorIndex = buffer.search(/\r?\n\r?\n/)
    }

    if (done) {
      break
    }
  }

  if (buffer.trim()) {
    consumeBlock(buffer)
  }

  await writeFile(outputFile, Buffer.concat(chunks))
}

function runCommand(
  command: string,
  args: string[],
  workdir: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: workdir,
      stdio: "inherit",
    })

    child.on("error", reject)
    child.on("exit", code => {
      if (code === 0) {
        resolve()
        return
      }

      reject(new Error(`${command} exited with code ${code}`))
    })
  })
}

async function ensurePauseAudio(
  targetFile: string,
  pauseMs: number,
  sampleRate: number,
  overwrite: boolean
): Promise<void> {
  if (!overwrite) {
    try {
      await stat(targetFile)
      return
    } catch {
      // continue
    }
  }

  await ensureDir(path.dirname(targetFile))
  await runCommand(
    "ffmpeg",
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      `anullsrc=r=${sampleRate}:cl=mono`,
      "-t",
      String(pauseMs / 1000),
      "-ac",
      "1",
      "-ar",
      String(sampleRate),
      "-c:a",
      "pcm_s16le",
      targetFile,
    ],
    process.cwd()
  )
}

async function normalizeAudioToWav(
  inputFile: string,
  outputFile: string,
  sampleRate: number,
  overwrite: boolean
): Promise<void> {
  if (!overwrite) {
    try {
      await stat(outputFile)
      return
    } catch {
      // continue
    }
  }

  await ensureDir(path.dirname(outputFile))
  await runCommand(
    "ffmpeg",
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      inputFile,
      "-ac",
      "1",
      "-ar",
      String(sampleRate),
      "-c:a",
      "pcm_s16le",
      outputFile,
    ],
    process.cwd()
  )
}

async function synthesizeTheme(
  bundle: ThemeBundle,
  outputDir: string,
  tts: TtsConfig,
  overwrite: boolean,
  pauseMs: number
): Promise<void> {
  const themeDir = path.join(outputDir, bundle.theme.id)
  const audioDir = path.join(themeDir, "audio")
  const segmentsDir = path.join(themeDir, "segments")
  const normalizedDir = path.join(themeDir, "normalized")
  const pauseFile = path.join(audioDir, "pause-5s.wav")
  const concatListFile = path.join(audioDir, "concat.txt")
  const finalAudioFile = path.join(audioDir, `${bundle.theme.id}.mp3`)

  await ensureDir(audioDir)
  await ensureDir(segmentsDir)
  await ensureDir(normalizedDir)
  await ensurePauseAudio(pauseFile, pauseMs, tts.sampleRate, overwrite)

  const concatLines: string[] = []

  for (const segment of bundle.segments) {
    if (segment.kind === "pause") {
      concatLines.push(`file '${pauseFile.replaceAll("'", "'\\''")}'`)
      continue
    }

    const segmentFile = path.join(segmentsDir, segment.fileName)
    const normalizedFile = path.join(
      normalizedDir,
      `${path.parse(segment.fileName).name}.wav`
    )
    if (overwrite) {
      await rm(segmentFile, { force: true })
      await rm(normalizedFile, { force: true })
    }

    try {
      await stat(segmentFile)
    } catch {
      await synthesizeSseSegment(segment.text, segmentFile, tts)
    }

    await normalizeAudioToWav(
      segmentFile,
      normalizedFile,
      tts.sampleRate,
      overwrite
    )

    concatLines.push(`file '${normalizedFile.replaceAll("'", "'\\''")}'`)
  }

  await writeFile(concatListFile, concatLines.join("\n"), "utf8")
  await runCommand(
    "ffmpeg",
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatListFile,
      "-ac",
      "1",
      "-ar",
      String(tts.sampleRate),
      "-acodec",
      "libmp3lame",
      finalAudioFile,
    ],
    process.cwd()
  )
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  const themes = buildThemeConfigs()

  if (args.listThemes) {
    console.log(
      JSON.stringify(
        themes.map(theme => ({
          id: theme.id,
          title: theme.title,
          description: theme.description,
        })),
        null,
        2
      )
    )
    return
  }

  const selectedThemeSet =
    args.selectedThemes === null ? null : new Set(args.selectedThemes)
  const selectedThemes = themes.filter(theme =>
    selectedThemeSet ? selectedThemeSet.has(theme.id) : true
  )

  if (selectedThemes.length === 0) {
    throw new Error("No themes selected. Use --list-themes to inspect theme ids.")
  }

  const summaryItems = await loadSummary(args.summaryFile)
  const cards = await loadCards(summaryItems)

  await ensureDir(args.outputDir)

  const bundles: ThemeBundle[] = []
  for (const theme of selectedThemes) {
    const matched = cards.filter(theme.match)
    const limited = args.limit === null ? matched : matched.slice(0, args.limit)

    if (limited.length === 0) {
      continue
    }

    const bundle = buildThemeBundle(theme, limited, args.pauseMs)
    bundles.push(bundle)
    await writeThemeBundle(bundle, args.outputDir)
  }

  await writeFile(
    path.join(args.outputDir, "index.json"),
    JSON.stringify(
      bundles.map(bundle => ({
        theme: bundle.theme.id,
        title: bundle.theme.title,
        description: bundle.theme.description,
        cardCount: bundle.cards.length,
        manifest: path.join(bundle.theme.id, "manifest.json"),
      })),
      null,
      2
    ),
    "utf8"
  )

  const synthesizedThemes: string[] = []
  if (args.synthesize) {
    const tts = resolveTtsConfig()
    for (const bundle of bundles) {
      await synthesizeTheme(
        bundle,
        args.outputDir,
        tts,
        args.overwrite,
        args.pauseMs
      )
      synthesizedThemes.push(bundle.theme.id)
    }
  }

  console.log(
    JSON.stringify(
      {
        outputDir: args.outputDir,
        summaryFile: args.summaryFile,
        preparedThemes: bundles.map(bundle => ({
          id: bundle.theme.id,
          title: bundle.theme.title,
          cardCount: bundle.cards.length,
        })),
        synthesizedThemes,
        synthesize: args.synthesize,
      },
      null,
      2
    )
  )
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
