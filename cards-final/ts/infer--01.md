---
card_id: "ef0a6b15-a7dd-4c54-b952-6142f5d6cfb5#01"
source_page_id: "ts-core-infer"
source_title: "infer 的用法"
module: "ts"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "hard"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "infer 的最核心用法"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# infer 的最核心用法

- `infer` 用在条件类型内部，当匹配到某种模式时可以“提取”中间的类型变量，例如 `T extends Promise<infer U> ? U : T`。
- 最常见场景是从函数类型、数组、对象类型中抽出参数/返回或元素类型，赋值给后续逻辑。
- infer 只能用在 `extends` 的条件类型中，推导失败时会走 `never` 分支，因此必须加默认值。
