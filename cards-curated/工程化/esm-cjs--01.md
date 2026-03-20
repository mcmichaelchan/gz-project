---
card_id: "c2dca8be-2df5-4c2a-9f19-33e3f5d9b1c6#01"
source_page_id: "engineering-esm-cjs"
source_title: "ESM 与 CJS 差异"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "ESM 和 CJS 在 Node 与浏览器里的差异"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# ESM 和 CJS 在 Node 与浏览器里的差异

- **加载机制**：CJS 是同步 `require`，只能在执行期调用；ESM 是静态 `import`，在解析阶段确定依赖。
- **执行时机**：CJS 运行时会执行模块顶层代码；ESM 则先分析依赖树后再异步执行，允许循环引用在 `live binding` 下工作。
- **默认导出 vs 命名导出**：CJS 导出值可以任意类型；ESM 支持多个 `export` 并保持引用，适合 tree shaking。
- **Node 支持**：Node 需要 `.mjs` 或 `package.json` 中 `"type":"module"` 声明才能当作 ESM，默认是 CJS；浏览器原生只支持 ESM，但 bundler 能编译到 CJS/CJS 兼容。
