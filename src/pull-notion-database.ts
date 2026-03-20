import { mkdir, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import process from "node:process"
import {
  APIErrorCode,
  Client,
  extractNotionId,
  isNotionClientError,
} from "@notionhq/client"
import { config as loadEnv } from "dotenv"

loadEnv({ path: path.resolve(process.cwd(), ".env.local"), quiet: true })
loadEnv({ quiet: true })

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

type Args = {
  input: string
  outPath: string | null
  limit: number | null
}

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

type SerializedPage = {
  id: string
  url: string
  title: string
  properties: Record<string, SerializedProperty>
  markdown: string
  blocks: SerializedBlock[]
}

type BlockStats = {
  blockTypes: Record<string, number>
  codeLanguages: Record<string, number>
}

type ExportDataSource = {
  id: string
  name: string
  url: string | null
  pageCount: number
  pagesWithCode: number
  stats: BlockStats
  pages: SerializedPage[]
}

type ExportOutput = {
  generatedAt: string
  updatedAt: string
  input: string
  resolvedId: string
  limit: number | null
  targetType: "database" | "data_source"
  database: JsonValue
  dataSources: ExportDataSource[]
}

type ExportProgress = {
  startedAt: string
  updatedAt: string
  status: "running" | "completed"
  totalDataSources: number
  processedDataSources: number
  currentDataSourceName: string | null
  totalPagesInCurrentDataSource: number
  processedPagesInCurrentDataSource: number
  totalPagesOverall: number
  processedPagesOverall: number
  lastPageTitle: string | null
}

function parseArgs(argv: string[]): Args {
  let input: string | null = null
  let outPath: string | null = null
  let limit: number | null = null

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]

    if (token === "--") {
      continue
    }

    if (token === "--out") {
      outPath = argv[index + 1] ?? null
      index += 1
      continue
    }

    if (token === "--limit") {
      const value = argv[index + 1]
      limit = value ? Number(value) : null
      index += 1
      continue
    }

    if (!input) {
      input = token
    }
  }

  if (!input) {
    throw new Error(
      "Usage: pnpm pull:notion -- <notion-database-or-data-source-url> [--limit 20] [--out output/file.json]"
    )
  }

  if (limit !== null && (!Number.isInteger(limit) || limit <= 0)) {
    throw new Error("--limit must be a positive integer")
  }

  return { input, outPath, limit }
}

function richTextToPlain(items: unknown): string {
  if (!Array.isArray(items)) {
    return ""
  }

  return items
    .map(item => {
      if (typeof item !== "object" || item === null) {
        return ""
      }

      const plainText = (item as { plain_text?: unknown }).plain_text
      return typeof plainText === "string" ? plainText : ""
    })
    .join("")
    .trim()
}

function richTextToMarkdown(items: unknown): string {
  if (!Array.isArray(items)) {
    return ""
  }

  return items
    .map(item => {
      const record = asRecord(item)
      const plainText = stringOrNull(record.plain_text) ?? ""
      const href = stringOrNull(record.href)
      const annotations = asRecord(record.annotations)

      if (!plainText) {
        return ""
      }

      if (annotations.code === true) {
        return `\`${plainText.replaceAll("`", "\\`")}\``
      }

      let output = href ? `[${plainText}](${href})` : plainText

      if (annotations.bold === true) {
        output = `**${output}**`
      }
      if (annotations.italic === true) {
        output = `_${output}_`
      }
      if (annotations.strikethrough === true) {
        output = `~~${output}~~`
      }
      if (annotations.underline === true) {
        output = `<u>${output}</u>`
      }

      return output
    })
    .join("")
    .trim()
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>
  }

  return {}
}

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null
}

function arrayOfRecords(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.map(item => asRecord(item))
}

function serializePropertyValue(property: Record<string, unknown>): JsonValue {
  const type = stringOrNull(property.type)
  if (!type) {
    return null
  }

  switch (type) {
    case "title":
    case "rich_text":
      return richTextToPlain(property[type])
    case "select":
      return stringOrNull(asRecord(property.select).name)
    case "multi_select":
      return arrayOfRecords(property.multi_select).map(option =>
        stringOrNull(option.name)
      )
    case "status":
      return stringOrNull(asRecord(property.status).name)
    case "relation":
      return arrayOfRecords(property.relation)
        .map(item => stringOrNull(item.id))
        .filter((item): item is string => item !== null)
    case "number":
    case "checkbox":
    case "url":
    case "email":
    case "phone_number":
    case "created_time":
    case "last_edited_time":
      return (property[type] as JsonValue | undefined) ?? null
    case "date":
      return asRecord(property.date) as JsonValue
    case "people":
      return arrayOfRecords(property.people)
        .map(item => stringOrNull(item.name))
        .filter((item): item is string => item !== null)
    case "formula":
      return asRecord(property.formula) as JsonValue
    case "rollup":
      return asRecord(property.rollup) as JsonValue
    case "files":
      return arrayOfRecords(property.files).map(file => {
        const fileRecord = asRecord(file.file)
        const externalRecord = asRecord(file.external)

        return {
          name: stringOrNull(file.name),
          url:
            stringOrNull(fileRecord.url) ??
            stringOrNull(externalRecord.url) ??
            stringOrNull(file.url),
        }
      })
    default:
      return (property[type] as JsonValue | undefined) ?? null
  }
}

function serializePropertySchema(
  properties: Record<string, unknown>
): Record<string, SerializedProperty> {
  return Object.fromEntries(
    Object.entries(properties).map(([key, value]) => {
      const property = asRecord(value)
      return [
        key,
        {
          id: stringOrNull(property.id) ?? key,
          name: stringOrNull(property.name) ?? key,
          type: stringOrNull(property.type) ?? "unknown",
          value: serializePropertyValue(property),
        },
      ]
    })
  )
}

async function withRetry<T>(
  label: string,
  fn: () => Promise<T>,
  retries = 4
): Promise<T> {
  let lastError: unknown = null

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (attempt === retries) {
        break
      }

      const delayMs = attempt * 500
      console.warn(`${label} failed on attempt ${attempt}, retrying in ${delayMs}ms`)
      await new Promise(resolve => setTimeout(resolve, delayMs))
    }
  }

  throw lastError
}

async function listBlockChildren(
  notion: Client,
  blockId: string
): Promise<Record<string, unknown>[]> {
  const results: Record<string, unknown>[] = []
  let startCursor: string | undefined

  do {
    const response = await withRetry(`blocks.children.list(${blockId})`, () =>
      notion.blocks.children.list({
        block_id: blockId,
        start_cursor: startCursor,
        page_size: 100,
      })
    )

    results.push(...response.results.map(item => asRecord(item)))
    startCursor = response.next_cursor ?? undefined
  } while (startCursor)

  return results
}

async function fetchBlockTree(
  notion: Client,
  blockId: string,
  seenBlockIds = new Set<string>()
): Promise<SerializedBlock[]> {
  const blocks = await listBlockChildren(notion, blockId)
  const serialized: SerializedBlock[] = []

  for (const block of blocks) {
    const type = stringOrNull(block.type) ?? "unknown"
    const payload = asRecord(block[type])
    const syncedFromBlockId =
      type === "synced_block"
        ? stringOrNull(asRecord(payload.synced_from).block_id)
        : null

    const nextChildrenBlockId =
      syncedFromBlockId && !seenBlockIds.has(syncedFromBlockId)
        ? syncedFromBlockId
        : stringOrNull(block.id)

    const text = richTextToPlain(payload.rich_text) || richTextToPlain(payload.caption)
    const markdownText =
      richTextToMarkdown(payload.rich_text) || richTextToMarkdown(payload.caption)
    const url =
      stringOrNull(payload.url) ??
      stringOrNull(asRecord(payload.external).url) ??
      stringOrNull(asRecord(payload.file).url) ??
      null

    const hasChildren = Boolean(block.has_children)
    const childSeen = new Set(seenBlockIds)
    if (nextChildrenBlockId) {
      childSeen.add(nextChildrenBlockId)
    }

    serialized.push({
      id: stringOrNull(block.id) ?? "",
      type,
      text,
      markdownText,
      hasChildren,
      language: stringOrNull(payload.language),
      url,
      syncedFromBlockId,
      children:
        hasChildren && nextChildrenBlockId
          ? await fetchBlockTree(notion, nextChildrenBlockId, childSeen)
          : [],
    })
  }

  return serialized
}

function collectBlockStats(blocks: SerializedBlock[], stats: BlockStats): void {
  for (const block of blocks) {
    stats.blockTypes[block.type] = (stats.blockTypes[block.type] ?? 0) + 1
    if (block.type === "code" && block.language) {
      stats.codeLanguages[block.language] =
        (stats.codeLanguages[block.language] ?? 0) + 1
    }
    if (block.children.length > 0) {
      collectBlockStats(block.children, stats)
    }
  }
}

function pageHasCodeBlock(blocks: SerializedBlock[]): boolean {
  for (const block of blocks) {
    if (block.type === "code") {
      return true
    }
    if (pageHasCodeBlock(block.children)) {
      return true
    }
  }

  return false
}

function indentMarkdown(markdown: string, spaces: number): string {
  const prefix = " ".repeat(spaces)
  return markdown
    .split("\n")
    .map(line => (line ? `${prefix}${line}` : line))
    .join("\n")
}

function renderBlocksToMarkdown(blocks: SerializedBlock[], depth = 0): string {
  const segments: string[] = []

  for (const block of blocks) {
    const text = block.markdownText || block.text
    const childMarkdown = renderBlocksToMarkdown(block.children, depth + 1).trim()

    switch (block.type) {
      case "heading_1":
        if (text) {
          segments.push(`# ${text}`)
        }
        break
      case "heading_2":
        if (text) {
          segments.push(`## ${text}`)
        }
        break
      case "heading_3":
        if (text) {
          segments.push(`### ${text}`)
        }
        break
      case "paragraph":
        if (text) {
          segments.push(text)
        }
        break
      case "bulleted_list_item": {
        const itemLine = `${"  ".repeat(depth)}- ${text}`.trimEnd()
        const nested = childMarkdown ? `\n${indentMarkdown(childMarkdown, 2)}` : ""
        segments.push(`${itemLine}${nested}`)
        break
      }
      case "numbered_list_item": {
        const itemLine = `${"  ".repeat(depth)}1. ${text}`.trimEnd()
        const nested = childMarkdown ? `\n${indentMarkdown(childMarkdown, 3)}` : ""
        segments.push(`${itemLine}${nested}`)
        break
      }
      case "code": {
        const language = block.language ?? ""
        segments.push(`\`\`\`${language}\n${block.text}\n\`\`\``.trim())
        break
      }
      case "toggle": {
        const summary = text || "Details"
        const body = childMarkdown ? `\n\n${childMarkdown}\n\n` : "\n\n"
        segments.push(`<details>\n<summary>${summary}</summary>${body}</details>`)
        break
      }
      case "callout": {
        const calloutBody = childMarkdown ? `\n${indentMarkdown(childMarkdown, 2)}` : ""
        segments.push(`> ${text}${calloutBody}`)
        break
      }
      case "quote":
        if (text) {
          segments.push(`> ${text}`)
        }
        break
      case "divider":
        segments.push("---")
        break
      case "bookmark":
      case "embed":
      case "link_preview": {
        const label = text || block.url || block.type
        if (block.url) {
          segments.push(`[${label}](${block.url})`)
        }
        break
      }
      case "image": {
        if (block.url) {
          segments.push(`![${text || "image"}](${block.url})`)
        }
        break
      }
      case "synced_block":
        if (childMarkdown) {
          segments.push(childMarkdown)
        }
        break
      default:
        if (text) {
          segments.push(text)
        }
        if (!text && childMarkdown) {
          segments.push(childMarkdown)
        }
        break
    }
  }

  return segments.filter(Boolean).join("\n\n").trim()
}

async function queryAllPages(
  notion: Client,
  dataSourceId: string,
  limit: number | null
): Promise<Record<string, unknown>[]> {
  const results: Record<string, unknown>[] = []
  let startCursor: string | undefined

  do {
    const response = await withRetry(`dataSources.query(${dataSourceId})`, () =>
      notion.dataSources.query({
        data_source_id: dataSourceId,
        start_cursor: startCursor,
        page_size: 100,
      })
    )

    for (const item of response.results) {
      const record = asRecord(item)
      if (stringOrNull(record.object) === "page") {
        results.push(record)
        if (limit !== null && results.length >= limit) {
          return results
        }
      }
    }

    startCursor = response.next_cursor ?? undefined
  } while (startCursor)

  return results
}

async function tryRetrieveDatabase(notion: Client, id: string) {
  try {
    const database = await notion.databases.retrieve({ database_id: id })
    return database.object === "database" ? database : null
  } catch (error) {
    if (
      isNotionClientError(error) &&
      error.code === APIErrorCode.ObjectNotFound
    ) {
      return null
    }

    throw error
  }
}

async function tryRetrieveDataSource(notion: Client, id: string) {
  try {
    const dataSource = await notion.dataSources.retrieve({ data_source_id: id })
    return dataSource.object === "data_source" ? dataSource : null
  } catch (error) {
    if (
      isNotionClientError(error) &&
      error.code === APIErrorCode.ObjectNotFound
    ) {
      return null
    }

    throw error
  }
}

function createOutput(
  input: string,
  resolvedId: string,
  limit: number | null,
  targetType: "database" | "data_source"
): ExportOutput {
  const now = new Date().toISOString()

  return {
    generatedAt: now,
    updatedAt: now,
    input,
    resolvedId,
    limit,
    targetType,
    database: null,
    dataSources: [],
  }
}

function createProgress(): ExportProgress {
  const now = new Date().toISOString()

  return {
    startedAt: now,
    updatedAt: now,
    status: "running",
    totalDataSources: 0,
    processedDataSources: 0,
    currentDataSourceName: null,
    totalPagesInCurrentDataSource: 0,
    processedPagesInCurrentDataSource: 0,
    totalPagesOverall: 0,
    processedPagesOverall: 0,
    lastPageTitle: null,
  }
}

function getPartialPath(targetPath: string): string {
  if (targetPath.endsWith(".json")) {
    return `${targetPath.slice(0, -5)}.partial.json`
  }

  return `${targetPath}.partial.json`
}

async function writeSnapshot(
  targetPath: string,
  output: ExportOutput,
  progress: ExportProgress
): Promise<void> {
  const partialPath = getPartialPath(targetPath)
  output.updatedAt = new Date().toISOString()
  progress.updatedAt = output.updatedAt

  await writeFile(
    partialPath,
    JSON.stringify(
      {
        ...output,
        progress,
      },
      null,
      2
    ),
    "utf8"
  )
}

function logProgress(progress: ExportProgress): void {
  const dsPart =
    progress.totalDataSources > 0
      ? `[data-source ${progress.processedDataSources + 1}/${progress.totalDataSources}]`
      : "[data-source ?/?]"
  const pagePart =
    progress.totalPagesInCurrentDataSource > 0
      ? `[page ${progress.processedPagesInCurrentDataSource}/${progress.totalPagesInCurrentDataSource}]`
      : "[page ?/?]"
  const titlePart = progress.lastPageTitle ? ` ${progress.lastPageTitle}` : ""

  console.log(`${dsPart} ${pagePart}${titlePart}`)
}

async function processPagesForDataSource(args: {
  notion: Client
  targetPath: string
  output: ExportOutput
  progress: ExportProgress
  dataSourceId: string
  dataSourceName: string
  dataSourceUrl: string | null
  pages: Record<string, unknown>[]
}): Promise<void> {
  const {
    notion,
    targetPath,
    output,
    progress,
    dataSourceId,
    dataSourceName,
    dataSourceUrl,
    pages,
  } = args

  const serializedPages: SerializedPage[] = []
  const stats: BlockStats = {
    blockTypes: {},
    codeLanguages: {},
  }
  const exportDataSource: ExportDataSource = {
    id: dataSourceId,
    name: dataSourceName,
    url: dataSourceUrl,
    pageCount: pages.length,
    pagesWithCode: 0,
    stats,
    pages: serializedPages,
  }

  output.dataSources.push(exportDataSource)

  progress.currentDataSourceName = dataSourceName
  progress.totalPagesInCurrentDataSource = pages.length
  progress.processedPagesInCurrentDataSource = 0
  await writeSnapshot(targetPath, output, progress)

  for (const page of pages) {
    const properties = serializePropertySchema(
      asRecord(page.properties) as Record<string, unknown>
    )
    const pageId = stringOrNull(page.id) ?? ""
    const pageTitle = String(properties.Name?.value ?? "")
    const blocks = await fetchBlockTree(notion, pageId)
    collectBlockStats(blocks, stats)

    serializedPages.push({
      id: pageId,
      url: stringOrNull(page.url) ?? "",
      title: pageTitle,
      properties,
      markdown: renderBlocksToMarkdown(blocks),
      blocks,
    })
    if (pageHasCodeBlock(blocks)) {
      exportDataSource.pagesWithCode += 1
    }

    progress.processedPagesInCurrentDataSource += 1
    progress.processedPagesOverall += 1
    progress.lastPageTitle = pageTitle
    logProgress(progress)
    await writeSnapshot(targetPath, output, progress)
  }

  progress.processedDataSources += 1
  await writeSnapshot(targetPath, output, progress)
}

async function main(): Promise<void> {
  const { input, outPath, limit } = parseArgs(process.argv.slice(2))
  const token = process.env.NOTION_TOKEN

  if (!token) {
    throw new Error("Missing NOTION_TOKEN in .env.local or environment")
  }

  const notion = new Client({ auth: token, timeoutMs: 20_000 })
  const resolvedId = extractNotionId(input) ?? input
  const database = await tryRetrieveDatabase(notion, resolvedId)
  const targetType = database ? "database" : "data_source"
  const output = createOutput(input, resolvedId, limit, targetType)
  const progress = createProgress()

  const defaultOutPath = path.resolve(
    process.cwd(),
    "output",
    `notion-${resolvedId.replaceAll("-", "")}.json`
  )
  const targetPath = outPath ? path.resolve(process.cwd(), outPath) : defaultOutPath

  await mkdir(path.dirname(targetPath), { recursive: true })

  if (database) {
    const databaseRecord = asRecord(database)
    const databaseDataSources = arrayOfRecords(databaseRecord.data_sources)
    progress.totalDataSources = databaseDataSources.length

    output.database = {
      id: stringOrNull(databaseRecord.id) ?? resolvedId,
      title: richTextToPlain(databaseRecord.title),
      url: stringOrNull(databaseRecord.url) ?? null,
    }

    for (const dataSourceRef of databaseDataSources) {
      const dataSource = await notion.dataSources.retrieve({
        data_source_id: stringOrNull(dataSourceRef.id) ?? "",
      })

      if (dataSource.object !== "data_source") {
        continue
      }

      const dataSourceRecord = asRecord(dataSource)
      const pages = await queryAllPages(notion, dataSource.id, limit)
      progress.totalPagesOverall += pages.length
      await processPagesForDataSource({
        notion,
        targetPath,
        output,
        progress,
        dataSourceId: dataSource.id,
        dataSourceName: richTextToPlain(dataSourceRecord.title),
        dataSourceUrl: stringOrNull(dataSourceRecord.url) ?? null,
        pages,
      })
    }
  } else {
    const dataSource = await tryRetrieveDataSource(notion, resolvedId)
    if (!dataSource) {
      throw new Error(`Could not resolve ${input} as a database or data source`)
    }

    const dataSourceRecord = asRecord(dataSource)
    const pages = await queryAllPages(notion, dataSource.id, limit)
    progress.totalDataSources = 1
    progress.totalPagesOverall = pages.length
    await processPagesForDataSource({
      notion,
      targetPath,
      output,
      progress,
      dataSourceId: dataSource.id,
      dataSourceName: richTextToPlain(dataSourceRecord.title),
      dataSourceUrl: stringOrNull(dataSourceRecord.url) ?? null,
      pages,
    })
  }

  progress.status = "completed"
  progress.currentDataSourceName = null
  progress.totalPagesInCurrentDataSource = 0
  progress.processedPagesInCurrentDataSource = 0
  await writeSnapshot(targetPath, output, progress)
  await writeFile(targetPath, JSON.stringify(output, null, 2), "utf8")
  await rename(getPartialPath(targetPath), `${targetPath}.completed.partial.json`).catch(
    () => {}
  )

  console.log(
    JSON.stringify(
      {
        writtenTo: targetPath,
        checkpointPath: `${targetPath}.completed.partial.json`,
        targetType: output.targetType,
        dataSourceCount: output.dataSources.length,
        processedPagesOverall: progress.processedPagesOverall,
      },
      null,
      2
    )
  )
}

main().catch(error => {
  if (isNotionClientError(error)) {
    console.error(`Notion API error: ${error.code}`)
    console.error(error.message)
  } else if (error instanceof Error) {
    console.error(error.message)
  } else {
    console.error(error)
  }

  process.exit(1)
})
