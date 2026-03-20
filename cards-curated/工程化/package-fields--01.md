---
card_id: "d5c76dd2-16c0-4ec6-9b73-8e2c7383910c#01"
source_page_id: "engineering-package-fields"
source_title: "package.json 字段对比"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "package.json 中 main/module/exports/types/browser 有什么区别"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# package.json 中 main/module/exports/types/browser 有什么区别

- `main`: Node 解析入口，CommonJS 优先加载；`module`：向支持 ESM 的 bundler 提供 ES 模块版本。
- `exports`: 细粒度控制入口路径，支持条件导出（`import` vs `require`）；没有 exports 时会退回 main/module。
- `types`: 指向 `.d.ts` 类型声明文件，TS 解析器用它而非 `.js`；通常与 `module` 配合。
- `browser`: 提供专门给浏览器打包的替代路径（可用于 shim Node API），Bundlers 会优先读取。
