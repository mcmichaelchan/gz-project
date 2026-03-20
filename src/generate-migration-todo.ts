import { mkdir, readFile, readdir, writeFile } from "node:fs/promises"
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

type ExportPage = {
  id: string
  title: string
  url: string
  properties: Record<string, SerializedProperty>
}

type ExportFile = {
  dataSources: Array<{
    pages: ExportPage[]
  }>
}

type Args = {
  inputPath: string
  cardsDir: string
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

type AggregatedEntry = {
  page: ExportPage
  module: string
  manifest: PageManifest | null
}

const DEFAULT_INPUT = path.resolve(process.cwd(), "output", "notion-full.json")
const DEFAULT_CARDS_DIR = path.resolve(process.cwd(), "cards")

function parseArgs(argv: string[]): Args {
  let inputPath = DEFAULT_INPUT
  let cardsDir = DEFAULT_CARDS_DIR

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

    if (token === "--cards-dir") {
      cardsDir = path.resolve(process.cwd(), argv[index + 1] ?? "")
      index += 1
      continue
    }
  }

  return { inputPath, cardsDir }
}

function getPropertyString(page: ExportPage, name: string): string | null {
  const value = page.properties[name]?.value
  return typeof value === "string" ? value : null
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

function formatWarnings(warnings: string[]): string {
  return warnings.join(", ")
}

function displayTitle(title: string): string {
  return title.trim() || "（无标题）"
}

function formatPageLine(entry: AggregatedEntry): string {
  const manifest = entry.manifest

  if (!manifest) {
    return `- [ ] ${displayTitle(entry.page.title)}`
  }

  if (manifest.status === "skipped") {
    return `- [x] ${displayTitle(entry.page.title)} -> skipped (${manifest.skipReason ?? "no reason"})`
  }

  const cardText = `${manifest.cardCount} card${manifest.cardCount === 1 ? "" : "s"}`
  const pathText = manifest.relativePageDir ? ` \`${manifest.relativePageDir}\`` : ""
  const warningText =
    manifest.warnings.length > 0 ? `, warnings: ${formatWarnings(manifest.warnings)}` : ""

  return `- [x] ${displayTitle(entry.page.title)} -> ${cardText}${pathText}${warningText}`
}

async function loadExportPages(inputPath: string): Promise<ExportPage[]> {
  const content = await readFile(inputPath, "utf8")
  const file = JSON.parse(content) as ExportFile
  return file.dataSources.flatMap(source => source.pages)
}

async function loadModuleManifests(cardsDir: string): Promise<PageManifest[]> {
  const manifestDir = path.resolve(cardsDir, "_meta", "modules")

  try {
    const files = await readdir(manifestDir)
    const manifests: PageManifest[] = []

    for (const fileName of files.sort()) {
      if (!fileName.endsWith(".json")) {
        continue
      }

      const fileContent = await readFile(path.resolve(manifestDir, fileName), "utf8")
      const manifest = JSON.parse(fileContent) as ModuleManifest
      manifests.push(...manifest.pages)
    }

    return manifests
  } catch {
    return []
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  const pages = (await loadExportPages(args.inputPath)).sort(comparePages)
  const manifests = await loadModuleManifests(args.cardsDir)
  const manifestByPageId = new Map(manifests.map(item => [item.sourcePageId, item]))
  const manifestByModuleAndTitle = new Map(
    manifests.map(item => [`${item.module}::${item.sourceTitle}`, item])
  )
  const entries: AggregatedEntry[] = pages.map(page => ({
    page,
    module: getPropertyString(page, "模块") ?? "未分类",
    manifest:
      manifestByPageId.get(page.id) ??
      manifestByModuleAndTitle.get(
        `${getPropertyString(page, "模块") ?? "未分类"}::${page.title}`
      ) ??
      null,
  }))

  const grouped = new Map<string, AggregatedEntry[]>()

  for (const entry of entries) {
    const bucket = grouped.get(entry.module) ?? []
    bucket.push(entry)
    grouped.set(entry.module, bucket)
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    sourceCount: entries.length,
    completedCount: entries.filter(entry => entry.manifest !== null).length,
    pendingCount: entries.filter(entry => entry.manifest === null).length,
    skippedCount: entries.filter(entry => entry.manifest?.status === "skipped").length,
    cardCount: manifests.reduce((total, item) => total + item.cardCount, 0),
    warningCount: entries.filter(entry => (entry.manifest?.warnings.length ?? 0) > 0).length,
  }

  const aggregatedManifest = {
    ...summary,
    modules: [...grouped.entries()]
      .sort(([left], [right]) => left.localeCompare(right, "zh-Hans-CN"))
      .map(([module, moduleEntries]) => ({
        module,
        sourceCount: moduleEntries.length,
        completedCount: moduleEntries.filter(entry => entry.manifest !== null).length,
        pendingCount: moduleEntries.filter(entry => entry.manifest === null).length,
        skippedCount: moduleEntries.filter(entry => entry.manifest?.status === "skipped").length,
        cardCount: moduleEntries.reduce(
          (total, entry) => total + (entry.manifest?.cardCount ?? 0),
          0
        ),
        pages: moduleEntries.map(entry => ({
          id: entry.page.id,
          title: entry.page.title,
          status: entry.manifest?.status ?? "pending",
          cardCount: entry.manifest?.cardCount ?? 0,
          warnings: entry.manifest?.warnings ?? [],
          relativePageDir: entry.manifest?.relativePageDir ?? null,
        })),
      })),
  }

  await mkdir(path.resolve(args.cardsDir, "_meta"), { recursive: true })
  await writeFile(
    path.resolve(args.cardsDir, "_meta", "migration-manifest.json"),
    JSON.stringify(aggregatedManifest, null, 2) + "\n",
    "utf8"
  )

  const todoLines: string[] = [
    "# Knowledge Card Migration TODO",
    "",
    "## Summary",
    `- Generated at: ${summary.generatedAt}`,
    `- Source pages: ${summary.sourceCount}`,
    `- Completed: ${summary.completedCount}`,
    `- Pending: ${summary.pendingCount}`,
    `- Skipped: ${summary.skippedCount}`,
    `- Generated cards: ${summary.cardCount}`,
    `- Pages with warnings: ${summary.warningCount}`,
    "",
  ]

  for (const [module, moduleEntries] of [...grouped.entries()].sort(([left], [right]) =>
    left.localeCompare(right, "zh-Hans-CN")
  )) {
    todoLines.push(`## ${module}`)
    for (const entry of moduleEntries) {
      todoLines.push(formatPageLine(entry))
    }
    todoLines.push("")
  }

  await writeFile(
    path.resolve(process.cwd(), "MIGRATION_TODO.md"),
    todoLines.join("\n").trimEnd() + "\n",
    "utf8"
  )
}

await main()
