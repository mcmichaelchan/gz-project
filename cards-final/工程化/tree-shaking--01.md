---
card_id: "9e42cfac-8c54-4f3f-bac9-5c7d3f26d1b2#01"
source_page_id: "engineering-tree-shaking"
source_title: "Tree Shaking 生效前提"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "Tree Shaking 生效的前提是什么？"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# Tree Shaking 生效的前提是什么？

- 必须使用 ES 模块（`import/export`），因为 tree shaking 基于静态分析语法来判断未使用的 export。
- 输出模块需要是静态可分析的，不能在运行时动态构造 `module.exports` 或 `export *`。
- 代码不能有副作用：被抛弃的模块不能改变全局状态，否则 bundler 会保留它。
- 构建链要走 `production` 模式：只有压缩/优化阶段才会开启 dead code elimination。
- 生产 bundle 需要开启 `module` scope 的 tree shaking、`sideEffects: false` 或 `.sideEffects` 条目提示哪些文件可以删。
