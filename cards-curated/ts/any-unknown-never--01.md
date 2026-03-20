---
card_id: "4c5b69f5-5c76-4c1e-8d40-6a0b48992f8b#01"
source_page_id: "ts-core-any-unknown-never"
source_title: "any unknown never 区别"
source_url: ""
module: "ts"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "any、unknown、never 的区别"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# any、unknown、never 的区别

- `any` 关闭类型检查，可以赋值给任何类型，最好只在逐步迁移 legacy 代码时临时使用。
- `unknown` 表示“类型未知”，不能直接访问属性或调用，必须先做类型守卫；可以安全地赋值给别的类型。
- `never` 表示永远不返回（抛错或无限循环）或不可能赋值的类型，常用于 `default` 分支的 `assertNever`。
- 归纳：从逃避检查（`any`）→ 安全转交（`unknown`）→ 表示无法发生（`never`）。
