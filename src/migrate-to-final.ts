/**
 * One-time migration: merges cards/ and cards-curated/ into cards-final/.
 *
 * Strategy:
 * 1. Copy all files from cards/ to cards-final/ (preserving relative paths)
 * 2. For each curated card in cards-curated/, read its card_id, find any
 *    matching file in cards-final/ with the same card_id, and overwrite it.
 *    If no match exists, write the curated card using its own relative path.
 */

import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import process from "node:process"

const CARDS_DIR = path.resolve(process.cwd(), "cards")
const CURATED_DIR = path.resolve(process.cwd(), "cards-curated")
const FINAL_DIR = path.resolve(process.cwd(), "cards-final")

// ---------- YAML frontmatter parser (minimal, reused from import-anki-staging) ----------

function parseScalar(value: string): string | number | boolean | null {
  const trimmed = value.trim()
  if (trimmed === "null" || trimmed === "~" || trimmed === "") return null
  if (trimmed === "true") return true
  if (trimmed === "false") return false
  if (/^-?\d+$/.test(trimmed)) return Number(trimmed)
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) return JSON.parse(trimmed)
  return trimmed
}

function extractCardId(content: string): string | null {
  if (!content.startsWith("---\n")) return null
  const endIndex = content.indexOf("\n---\n", 4)
  if (endIndex === -1) return null
  const frontmatterRaw = content.slice(4, endIndex)

  for (const line of frontmatterRaw.split("\n")) {
    const sep = line.indexOf(":")
    if (sep === -1) continue
    const key = line.slice(0, sep).trim()
    if (key === "card_id") {
      const raw = line.slice(sep + 1).trim()
      const val = parseScalar(raw)
      return typeof val === "string" ? val : null
    }
  }

  return null
}

// ---------- File walking ----------

async function collectMarkdownFiles(rootDir: string): Promise<string[]> {
  const files: string[] = []

  async function walk(dir: string): Promise<void> {
    let entries: Array<{ name: string; isDirectory(): boolean; isFile(): boolean }>
    try {
      entries = await readdir(dir, { withFileTypes: true, encoding: "utf8" })
    } catch {
      return
    }

    for (const entry of entries) {
      if (entry.name === "_meta") continue
      const abs = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        await walk(abs)
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(abs)
      }
    }
  }

  await walk(rootDir)
  return files.sort((a, b) => a.localeCompare(b))
}

async function ensureDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true })
}

// ---------- Main ----------

async function main(): Promise<void> {
  console.log("=== migrate-to-final ===\n")

  // Step 1: Copy all base cards to cards-final/
  console.log("Step 1: Copying cards/ → cards-final/ ...")
  const baseFiles = await collectMarkdownFiles(CARDS_DIR)
  let baseCopied = 0

  for (const abs of baseFiles) {
    const rel = path.relative(CARDS_DIR, abs)
    const dest = path.join(FINAL_DIR, rel)
    await ensureDir(path.dirname(dest))
    await copyFile(abs, dest)
    baseCopied++
  }

  console.log(`  Copied ${baseCopied} base cards.\n`)

  // Build a card_id → absolute path index over cards-final/ for fast lookup
  const finalFiles = await collectMarkdownFiles(FINAL_DIR)
  const idToFinalPath = new Map<string, string>()

  for (const abs of finalFiles) {
    const content = await readFile(abs, "utf8")
    const cardId = extractCardId(content)
    if (cardId) {
      idToFinalPath.set(cardId, abs)
    }
  }

  // Step 2: Overlay curated cards
  console.log("Step 2: Overlaying cards-curated/ → cards-final/ ...")
  const curatedFiles = await collectMarkdownFiles(CURATED_DIR)
  let overwritten = 0
  let addedNew = 0

  for (const abs of curatedFiles) {
    const content = await readFile(abs, "utf8")
    const cardId = extractCardId(content)

    let dest: string

    if (cardId && idToFinalPath.has(cardId)) {
      // Overwrite the matching base card in-place
      dest = idToFinalPath.get(cardId)!
      overwritten++
    } else {
      // No match — write using the curated card's own relative path
      const rel = path.relative(CURATED_DIR, abs)
      dest = path.join(FINAL_DIR, rel)
      await ensureDir(path.dirname(dest))
      addedNew++
    }

    await writeFile(dest, content, "utf8")
  }

  console.log(`  Overwrote ${overwritten} existing cards.`)
  console.log(`  Added ${addedNew} new curated-only cards.\n`)

  // Summary
  const finalCount = (await collectMarkdownFiles(FINAL_DIR)).length
  console.log("=== Done ===")
  console.log(`  cards-final/ now has ${finalCount} cards.`)
  console.log(`  (${baseCopied} base + ${addedNew} curated-only, ${overwritten} curated overwrites)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
