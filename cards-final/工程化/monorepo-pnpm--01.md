---
card_id: "a6d1c0f9-d3aa-4b6b-8d20-36cb9f0f7c5c#01"
source_page_id: "engineering-monorepo"
source_title: "Monorepo 与 pnpm workspace"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "Monorepo 和 pnpm workspace 的价值与代价"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# Monorepo 和 pnpm workspace 的价值与代价

- **价值**：统一依赖版本、共享模块、统一 lint/test/CI 过程，路由跨包、复用工具链更容易。
- **pnpm workspace**：用硬链接共享 `node_modules`，安装速度大幅提升，避免重复依赖；支持 `workspace:*` 之间的本地引用。
- **代价**：单个版本变更可能影响多个包；需要额外的构建策略（bazel/lerna）隔离；CI 需要避免每个包全量重跑。
