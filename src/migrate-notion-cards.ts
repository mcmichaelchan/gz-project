import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import process from "node:process"

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

type SerializedProperty = {
  id: string
  name: string
  type: string
  value: JsonValue
}

type SerializedBlock = {
  id: string
  type: string
  text: string
  markdownText: string
  hasChildren: boolean
  language: string | null
  url: string | null
  syncedFromBlockId: string | null
  children: SerializedBlock[]
}

type ExportPage = {
  id: string
  url: string
  title: string
  properties: Record<string, SerializedProperty>
  markdown: string
  blocks: SerializedBlock[]
}

type ExportFile = {
  dataSources: Array<{
    pages: ExportPage[]
  }>
}

type Args = {
  inputPath: string
  outDir: string
  moduleFilter: string | null
}

type PlannedCard = {
  bodyBlocks: SerializedBlock[]
  splitReason: string
  titleParts: string[]
}

type CardManifest = {
  cardId: string
  cardTitle: string
  relativePath: string
  splitReason: string
  warnings: string[]
}

type PageManifest = {
  sourcePageId: string
  sourceTitle: string
  sourceUrl: string
  module: string
  moduleSlug: string
  knowledgeType: string | null
  importance: string | null
  difficulty: string | null
  lastEditedAt: string | null
  status: "migrated" | "skipped"
  skipReason: string | null
  cardCount: number
  splitReasons: string[]
  warnings: string[]
  relativePageDir: string | null
  cards: CardManifest[]
}

type ModuleManifest = {
  generatedAt: string
  inputPath: string
  module: string
  moduleSlug: string
  sourceCount: number
  migratedCount: number
  skippedCount: number
  cardCount: number
  pages: PageManifest[]
}

type RenderContext = {
  headingLevel: number
  listDepth: number
}

type Section = {
  title: string
  bodyBlocks: SerializedBlock[]
}

const DEFAULT_INPUT = path.resolve(process.cwd(), "output", "notion-full.json")
const DEFAULT_OUT_DIR = path.resolve(process.cwd(), "cards")
const META_MODULES_DIR = path.resolve(DEFAULT_OUT_DIR, "_meta", "modules")
const PRIMARY_SPLIT_THRESHOLD = 900
const NESTED_SPLIT_THRESHOLD = 650
const MANY_SECTIONS_THRESHOLD = 450
const PLACEHOLDER_TEXTS = new Set(["略", "参考ppt。", "参考ppt", "基本按照ppt去讲就好了。"])

function parseArgs(argv: string[]): Args {
  let inputPath = DEFAULT_INPUT
  let outDir = DEFAULT_OUT_DIR
  let moduleFilter: string | null = null

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]

    if (token === "--") {
      continue
    }

    if (token === "--input") {
      inputPath = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }

    if (token === "--out-dir") {
      outDir = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }

    if (token === "--module") {
      moduleFilter = argv[index + 1] ?? null
      index += 1
      continue
    }
  }

  return { inputPath, outDir, moduleFilter }
}

function getPropertyString(page: ExportPage, name: string): string | null {
  const value = page.properties[name]?.value
  return typeof value === "string" ? value : null
}

function getPropertyStringArray(page: ExportPage, name: string): string[] {
  const value = page.properties[name]?.value
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : []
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

function getBlockText(block: SerializedBlock): string {
  return (block.markdownText || block.text).trim()
}

function makeParagraphBlock(text: string): SerializedBlock {
  return {
    id: "",
    type: "paragraph",
    text,
    markdownText: text,
    hasChildren: false,
    language: null,
    url: null,
    syncedFromBlockId: null,
    children: [],
  }
}

function summarizeSectionTitle(text: string): { title: string; intro: string | null } {
  const trimmed = text.trim()
  const colonIndexCandidates = [trimmed.indexOf("："), trimmed.indexOf(":")].filter(
    value => value > 1
  )
  const colonIndex =
    colonIndexCandidates.length > 0 ? Math.min(...colonIndexCandidates) : -1

  if (colonIndex > 1 && colonIndex <= 24 && trimmed.length > 28) {
    return {
      title: trimmed.slice(0, colonIndex).trim(),
      intro: trimmed,
    }
  }

  if (trimmed.length > 42) {
    return {
      title: `${trimmed.slice(0, 42).trim()}...`,
      intro: trimmed,
    }
  }

  return {
    title: trimmed,
    intro: null,
  }
}

function isPlaceholderText(text: string): boolean {
  return PLACEHOLDER_TEXTS.has(text.trim())
}

function isNotionSignedUrl(url: string | null): boolean {
  if (!url) {
    return false
  }

  return (
    url.includes("prod-files-secure.s3") ||
    url.includes("X-Amz-Algorithm=") ||
    url.includes("x-id=GetObject")
  )
}

function normalizeBlocks(blocks: SerializedBlock[]): SerializedBlock[] {
  const normalized: SerializedBlock[] = []

  for (const block of blocks) {
    const children = normalizeBlocks(block.children)
    const nextBlock = {
      ...block,
      children,
    }

    if (block.type === "synced_block" || block.type === "column_list" || block.type === "column") {
      normalized.push(...children)
      continue
    }

    if (block.type === "paragraph" && !getBlockText(nextBlock) && children.length === 0) {
      continue
    }

    normalized.push(nextBlock)
  }

  return normalized
}

function estimateBlocksLength(blocks: SerializedBlock[]): number {
  return blocks.reduce((total, block) => total + estimateBlockLength(block), 0)
}

function estimateBlockLength(block: SerializedBlock): number {
  const text = getBlockText(block)
  let score = text.length

  switch (block.type) {
    case "heading_1":
    case "heading_2":
    case "heading_3":
      score += 24
      break
    case "toggle":
      score += block.children.length > 0 ? 48 : 20
      break
    case "code":
      score += Math.max(80, block.text.length)
      break
    case "image":
    case "file":
    case "video":
    case "bookmark":
    case "embed":
    case "link_preview":
      score += 80
      break
    case "table":
      score += 120
      break
    default:
      break
  }

  return score + estimateBlocksLength(block.children)
}

function pageHasUsefulAttachment(blocks: SerializedBlock[]): boolean {
  for (const block of blocks) {
    if (
      (block.type === "file" || block.type === "video" || block.type === "embed" || block.type === "bookmark") &&
      block.url
    ) {
      return true
    }

    if (pageHasUsefulAttachment(block.children)) {
      return true
    }
  }

  return false
}

function hasMeaningfulBlock(blocks: SerializedBlock[]): boolean {
  for (const block of blocks) {
    const text = getBlockText(block)

    if (block.type === "code") {
      return true
    }

    if (
      (block.type === "image" || block.type === "file" || block.type === "video" || block.type === "embed") &&
      block.url
    ) {
      return true
    }

    if (text && !isPlaceholderText(text)) {
      return true
    }

    if (hasMeaningfulBlock(block.children)) {
      return true
    }
  }

  return false
}

function collectWarnings(blocks: SerializedBlock[]): string[] {
  const warnings = new Set<string>()

  function visit(nodes: SerializedBlock[]): void {
    for (const block of nodes) {
      if (block.type === "image" && isNotionSignedUrl(block.url)) {
        warnings.add("expiring_image_assets")
      }
      if (block.type === "file" && isNotionSignedUrl(block.url)) {
        warnings.add("expiring_file_assets")
      }
      if (block.type === "table") {
        warnings.add("table_rows_not_serialized")
      }
      if (block.type === "paragraph" && isPlaceholderText(getBlockText(block))) {
        warnings.add("placeholder_source_text")
      }

      visit(block.children)
    }
  }

  visit(blocks)
  return [...warnings]
}

function collectHeadingSections(blocks: SerializedBlock[]): Section[] {
  const heading2Count = blocks.filter(block => block.type === "heading_2").length
  const heading3Count = blocks.filter(block => block.type === "heading_3").length
  const anchorType = heading2Count >= 2 ? "heading_2" : heading3Count >= 2 ? "heading_3" : null

  if (!anchorType) {
    return []
  }

  return splitBlocksByAnchor(blocks, block => block.type === anchorType, "heading")
}

function collectToggleSections(blocks: SerializedBlock[]): Section[] {
  const toggleCount = blocks.filter(block => block.type === "toggle").length
  if (toggleCount < 2) {
    return []
  }

  return splitBlocksByAnchor(blocks, block => block.type === "toggle", "toggle")
}

function splitBlocksByAnchor(
  blocks: SerializedBlock[],
  isAnchor: (block: SerializedBlock) => boolean,
  kind: "heading" | "toggle"
): Section[] {
  const sections: Section[] = []
  let preface: SerializedBlock[] = []
  let current: Section | null = null

  for (const block of blocks) {
    if (isAnchor(block)) {
      if (current) {
        sections.push(current)
      }

      current = {
        title:
          kind === "toggle"
            ? summarizeSectionTitle(getBlockText(block)).title
            : getBlockText(block),
        bodyBlocks:
          kind === "toggle"
            ? anchorBodyBlocks(block, summarizeSectionTitle(getBlockText(block)).intro)
            : [],
      }
      continue
    }

    if (current) {
      current.bodyBlocks.push(block)
    } else {
      preface.push(block)
    }
  }

  if (current) {
    sections.push(current)
  }

  if (sections.length > 0 && preface.length > 0) {
    sections[0] = {
      ...sections[0],
      bodyBlocks: [...preface, ...sections[0].bodyBlocks],
    }
  }

  return sections
    .map(section => ({
      ...section,
      bodyBlocks:
        section.bodyBlocks.length > 0
          ? section.bodyBlocks
          : [makeParagraphBlock(section.title)],
    }))
    .filter(section => section.title)
}

function anchorBodyBlocks(
  block: SerializedBlock,
  introText: string | null = null
): SerializedBlock[] {
  const introBlocks = introText ? [makeParagraphBlock(introText)] : []

  if (block.children.length > 0) {
    return [...introBlocks, ...block.children]
  }

  const text = getBlockText(block)
  return text ? [...introBlocks, makeParagraphBlock(text)] : introBlocks
}

function shouldSplitSections(
  sections: Section[],
  totalLength: number,
  depth: number
): boolean {
  const threshold = depth === 0 ? PRIMARY_SPLIT_THRESHOLD : NESTED_SPLIT_THRESHOLD

  if (sections.length < 2) {
    return false
  }

  if (totalLength >= threshold) {
    return true
  }

  return sections.length >= 4 && totalLength >= MANY_SECTIONS_THRESHOLD
}

function planCards(
  blocks: SerializedBlock[],
  titleParts: string[] = [],
  depth = 0,
  reasonTrail: string[] = []
): PlannedCard[] {
  const totalLength = estimateBlocksLength(blocks)

  if (depth < 2 && blocks.length === 1 && blocks[0].type === "toggle" && blocks[0].children.length > 0) {
    const unwrapTitle = getBlockText(blocks[0])
    const childCards = planCards(
      blocks[0].children,
      [...titleParts, unwrapTitle],
      depth + 1,
      [...reasonTrail, "single_toggle_wrapper"]
    )

    if (childCards.length > 1 || totalLength >= PRIMARY_SPLIT_THRESHOLD) {
      return childCards
    }
  }

  const headingSections = collectHeadingSections(blocks)
  if (shouldSplitSections(headingSections, totalLength, depth)) {
    return headingSections.flatMap(section =>
      planCards(section.bodyBlocks, [...titleParts, section.title], depth + 1, [
        ...reasonTrail,
        "heading_sections",
      ])
    )
  }

  const toggleSections = collectToggleSections(blocks)
  if (shouldSplitSections(toggleSections, totalLength, depth)) {
    return toggleSections.flatMap(section =>
      planCards(section.bodyBlocks, [...titleParts, section.title], depth + 1, [
        ...reasonTrail,
        "toggle_sections",
      ])
    )
  }

  return [
    {
      bodyBlocks: blocks,
      splitReason: reasonTrail.length > 0 ? reasonTrail.join(" > ") : "single_card",
      titleParts,
    },
  ]
}

function indentMarkdown(markdown: string, spaces: number): string {
  const prefix = " ".repeat(spaces)
  return markdown
    .split("\n")
    .map(line => (line ? `${prefix}${line}` : line))
    .join("\n")
}

function renderBlocks(blocks: SerializedBlock[], context: RenderContext): string {
  const segments: string[] = []

  for (const block of blocks) {
    const rendered = renderBlock(block, context).trim()
    if (rendered) {
      segments.push(rendered)
    }
  }

  return segments.join("\n\n").trim()
}

function renderBlock(block: SerializedBlock, context: RenderContext): string {
  const text = getBlockText(block)

  switch (block.type) {
    case "heading_1":
    case "heading_2":
    case "heading_3": {
      if (!text) {
        return ""
      }

      const levelOffset =
        block.type === "heading_1" ? 0 : block.type === "heading_2" ? 0 : 1
      const level = Math.min(6, Math.max(2, context.headingLevel + levelOffset))
      return `${"#".repeat(level)} ${text}`
    }
    case "paragraph":
      return text
    case "bulleted_list_item": {
      const itemLine = `${"  ".repeat(context.listDepth)}- ${text}`.trimEnd()
      const childMarkdown = renderBlocks(block.children, {
        headingLevel: context.headingLevel,
        listDepth: context.listDepth + 1,
      })
      const nested = childMarkdown ? `\n${indentMarkdown(childMarkdown, 2)}` : ""
      return `${itemLine}${nested}`.trim()
    }
    case "numbered_list_item": {
      const itemLine = `${"  ".repeat(context.listDepth)}1. ${text}`.trimEnd()
      const childMarkdown = renderBlocks(block.children, {
        headingLevel: context.headingLevel,
        listDepth: context.listDepth + 1,
      })
      const nested = childMarkdown ? `\n${indentMarkdown(childMarkdown, 3)}` : ""
      return `${itemLine}${nested}`.trim()
    }
    case "toggle": {
      if (block.children.length === 0) {
        return `${"  ".repeat(context.listDepth)}- ${text}`.trimEnd()
      }

      if (context.listDepth > 0) {
        const childMarkdown = renderBlocks(block.children, {
          headingLevel: Math.min(6, context.headingLevel + 1),
          listDepth: context.listDepth + 1,
        })
        const nested = childMarkdown ? `\n${indentMarkdown(childMarkdown, 2)}` : ""
        return `${"  ".repeat(context.listDepth)}- ${text}${nested}`.trimEnd()
      }

      const heading = `${"#".repeat(Math.min(6, context.headingLevel))} ${text}`
      const childMarkdown = renderBlocks(block.children, {
        headingLevel: Math.min(6, context.headingLevel + 1),
        listDepth: 0,
      })
      return [heading, childMarkdown].filter(Boolean).join("\n\n").trim()
    }
    case "code": {
      const language = block.language ?? ""
      return `\`\`\`${language}\n${block.text}\n\`\`\``.trim()
    }
    case "callout": {
      const childMarkdown = renderBlocks(block.children, {
        headingLevel: context.headingLevel,
        listDepth: context.listDepth,
      })
      const body = childMarkdown ? `\n${indentMarkdown(childMarkdown, 2)}` : ""
      return `> ${text}${body}`.trim()
    }
    case "quote":
      return text ? `> ${text}` : ""
    case "bookmark":
    case "embed":
    case "link_preview": {
      if (!block.url) {
        return text
      }
      const label = text || "外部链接"
      return `[${label}](${block.url})`
    }
    case "video": {
      if (!block.url) {
        return text
      }
      const label = text || "视频链接"
      return `[${label}](${block.url})`
    }
    case "file": {
      if (isNotionSignedUrl(block.url)) {
        return "_附件资源需从 Notion 本地导出补回_"
      }

      if (!block.url) {
        return "_附件资源未提供可用链接_"
      }

      const label = text || "附件"
      return `[${label}](${block.url})`
    }
    case "image": {
      if (isNotionSignedUrl(block.url)) {
        return "_图片资源需从 Notion 本地导出补回_"
      }

      if (!block.url) {
        return "_图片资源未提供可用链接_"
      }

      return `![${text || "image"}](${block.url})`
    }
    case "table":
      return "> 表格单元格内容未进入当前 JSON 导出，需要回看原始 Notion 导出补齐。"
    case "table_row":
      return ""
    default: {
      if (text) {
        return text
      }

      if (block.children.length > 0) {
        return renderBlocks(block.children, context)
      }

      return ""
    }
  }
}

function yamlScalar(value: string | number | boolean | null): string {
  if (value === null) {
    return "null"
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }

  return JSON.stringify(value)
}

function renderYamlList(name: string, items: string[]): string[] {
  if (items.length === 0) {
    return [`${name}: []`]
  }

  return [ `${name}:`, ...items.map(item => `  - ${yamlScalar(item)}`) ]
}

function renderFrontmatter(page: ExportPage, moduleName: string, card: PlannedCard, cardIndex: number, totalCards: number, warnings: string[]): string {
  const title = [page.title, ...card.titleParts].join(" / ")
  const lines = [
    "---",
    `card_id: ${yamlScalar(`${page.id}#${String(cardIndex).padStart(2, "0")}`)}`,
    `source_page_id: ${yamlScalar(page.id)}`,
    `source_title: ${yamlScalar(page.title)}`,
    `source_url: ${yamlScalar(page.url)}`,
    `module: ${yamlScalar(moduleName)}`,
    `knowledge_type: ${yamlScalar(getPropertyString(page, "知识类型"))}`,
    `importance: ${yamlScalar(getPropertyString(page, "知识重要程度"))}`,
    `difficulty: ${yamlScalar(getPropertyString(page, "知识难度"))}`,
    `last_edited_at: ${yamlScalar(getPropertyString(page, "最后修改时间"))}`,
    ...renderYamlList("related_question_ids", getPropertyStringArray(page, "关联题目")),
    `card_title: ${yamlScalar(title)}`,
    `card_index: ${yamlScalar(cardIndex)}`,
    `card_total: ${yamlScalar(totalCards)}`,
    `split_reason: ${yamlScalar(card.splitReason)}`,
    ...renderYamlList("title_path", card.titleParts),
    ...renderYamlList("warnings", warnings),
    "---",
  ]

  return lines.join("\n")
}

function renderCardFile(page: ExportPage, moduleName: string, card: PlannedCard, cardIndex: number, totalCards: number, warnings: string[]): string {
  const cardTitle = [page.title, ...card.titleParts].join(" / ")
  const bodyMarkdown = renderBlocks(card.bodyBlocks, {
    headingLevel: 2,
    listDepth: 0,
  })
  const frontmatter = renderFrontmatter(page, moduleName, card, cardIndex, totalCards, warnings)

  return [frontmatter, `# ${cardTitle}`, bodyMarkdown].filter(Boolean).join("\n\n").trim() + "\n"
}

function buildPageDirName(page: ExportPage): string {
  const titleSlug = slugify(page.title) ?? "untitled"
  return `${titleSlug}--${page.id.slice(0, 8)}`
}

function comparePages(left: ExportPage, right: ExportPage): number {
  const moduleLeft = getPropertyString(left, "模块") ?? ""
  const moduleRight = getPropertyString(right, "模块") ?? ""

  return (
    moduleLeft.localeCompare(moduleRight, "zh-Hans-CN") ||
    left.title.localeCompare(right.title, "zh-Hans-CN") ||
    left.id.localeCompare(right.id)
  )
}

async function readExportFile(inputPath: string): Promise<ExportPage[]> {
  const content = await readFile(inputPath, "utf8")
  const file = JSON.parse(content) as ExportFile
  return file.dataSources.flatMap(source => source.pages)
}

async function writeModuleManifest(
  outDir: string,
  moduleName: string,
  moduleSlug: string,
  inputPath: string,
  pages: PageManifest[]
): Promise<void> {
  await mkdir(path.resolve(outDir, "_meta", "modules"), { recursive: true })

  const manifest: ModuleManifest = {
    generatedAt: new Date().toISOString(),
    inputPath: path.relative(process.cwd(), inputPath),
    module: moduleName,
    moduleSlug,
    sourceCount: pages.length,
    migratedCount: pages.filter(page => page.status === "migrated").length,
    skippedCount: pages.filter(page => page.status === "skipped").length,
    cardCount: pages.reduce((total, page) => total + page.cardCount, 0),
    pages,
  }

  await writeFile(
    path.resolve(outDir, "_meta", "modules", `${moduleSlug}.json`),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  )
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  const pages = (await readExportFile(args.inputPath)).sort(comparePages)
  const filteredPages = pages.filter(page => {
    if (!args.moduleFilter) {
      return true
    }

    return (getPropertyString(page, "模块") ?? "未分类") === args.moduleFilter
  })

  if (filteredPages.length === 0) {
    throw new Error(args.moduleFilter ? `No pages found for module: ${args.moduleFilter}` : "No pages found in export")
  }

  const modules = new Map<string, ExportPage[]>()

  for (const page of filteredPages) {
    const moduleName = getPropertyString(page, "模块") ?? "未分类"
    const bucket = modules.get(moduleName) ?? []
    bucket.push(page)
    modules.set(moduleName, bucket)
  }

  await mkdir(args.outDir, { recursive: true })
  await mkdir(META_MODULES_DIR, { recursive: true })

  for (const [moduleName, modulePages] of [...modules.entries()].sort(([left], [right]) =>
    left.localeCompare(right, "zh-Hans-CN")
  )) {
    const moduleSlug = slugify(moduleName) ?? "uncategorized"
    const moduleDir = path.resolve(args.outDir, moduleSlug)
    await rm(moduleDir, { recursive: true, force: true })
    await mkdir(moduleDir, { recursive: true })

    const pageManifests: PageManifest[] = []

    for (const page of modulePages.sort(comparePages)) {
      const normalizedBlocks = normalizeBlocks(page.blocks)
      const warnings = collectWarnings(normalizedBlocks)
      const meaningful = hasMeaningfulBlock(normalizedBlocks)
      const usefulAttachment = pageHasUsefulAttachment(normalizedBlocks)

      if (!meaningful && !usefulAttachment) {
        pageManifests.push({
          sourcePageId: page.id,
          sourceTitle: page.title,
          sourceUrl: page.url,
          module: moduleName,
          moduleSlug,
          knowledgeType: getPropertyString(page, "知识类型"),
          importance: getPropertyString(page, "知识重要程度"),
          difficulty: getPropertyString(page, "知识难度"),
          lastEditedAt: getPropertyString(page, "最后修改时间"),
          status: "skipped",
          skipReason: "empty_or_placeholder_source",
          cardCount: 0,
          splitReasons: [],
          warnings,
          relativePageDir: null,
          cards: [],
        })
        continue
      }

      const plannedCards = planCards(normalizedBlocks)
      const pageDir = path.resolve(moduleDir, buildPageDirName(page))
      await mkdir(pageDir, { recursive: true })

      const cards: CardManifest[] = []

      for (const [index, card] of plannedCards.entries()) {
        const fileName = `${String(index + 1).padStart(2, "0")}.md`
        const cardPath = path.resolve(pageDir, fileName)
        const fileContent = renderCardFile(
          page,
          moduleName,
          card,
          index + 1,
          plannedCards.length,
          warnings
        )

        await writeFile(cardPath, fileContent, "utf8")

        cards.push({
          cardId: `${page.id}#${String(index + 1).padStart(2, "0")}`,
          cardTitle: [page.title, ...card.titleParts].join(" / "),
          relativePath: path.relative(process.cwd(), cardPath),
          splitReason: card.splitReason,
          warnings,
        })
      }

      pageManifests.push({
        sourcePageId: page.id,
        sourceTitle: page.title,
        sourceUrl: page.url,
        module: moduleName,
        moduleSlug,
        knowledgeType: getPropertyString(page, "知识类型"),
        importance: getPropertyString(page, "知识重要程度"),
        difficulty: getPropertyString(page, "知识难度"),
        lastEditedAt: getPropertyString(page, "最后修改时间"),
        status: "migrated",
        skipReason: null,
        cardCount: cards.length,
        splitReasons: [...new Set(cards.map(card => card.splitReason))],
        warnings,
        relativePageDir: path.relative(process.cwd(), pageDir),
        cards,
      })
    }

    await writeModuleManifest(args.outDir, moduleName, moduleSlug, args.inputPath, pageManifests)
    console.log(
      `Migrated module ${moduleName}: ${pageManifests.filter(page => page.status === "migrated").length}/${pageManifests.length} pages`
    )
  }
}

await main()
