---
card_id: "84b7c350-5397-4182-bf43-95e8d8c3de91#01"
source_page_id: "engineering-source-map"
source_title: "Source Map 作用与风险"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "Source Map 的作用、线上风险与治理"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# Source Map 的作用、线上风险与治理

- 作用：定位编译/压缩后的代码，浏览器在 devtools 能把报错映射回源代码，便于定位 bug 和断点调试。
- 风险：泄露原始源码结构，攻击者可还原开发代码；也可能暴露敏感注释、API 路径。
- 治理：生产环境只对授权用户开放 source map；通过 `devtool` 控制生成级别，例如 `hidden-source-map` 排除 StackTrace；或深度混淆后再发布。
