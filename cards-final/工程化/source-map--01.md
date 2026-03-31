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
card_title: "Source Map 是什么？生产环境有什么风险？"
card_index: 1
card_total: 1
split_reason: "ai_rewrite"
title_path: []
warnings: []
---

# Source Map 是什么？生产环境有什么风险？

### 作用
Source Map 是一个 JSON 映射文件，记录编译/压缩后的代码与源代码之间的位置对应关系。浏览器 DevTools 可据此把报错和断点映射回原始源码。

### 生产环境风险
- **源码泄露**：攻击者拿到 `.map` 文件后可完整还原源码结构、变量命名、注释
- **暴露敏感信息**：API 路径、内部逻辑、调试注释都会暴露

### 治理策略
| 方案 | 特点 |
|---|---|
| `hidden-source-map` | 生成 .map 但不在 bundle 尾部加 `//# sourceMappingURL`，外部无法自动发现 |
| 上传到私有存储 | .map 按版本存到内部服务，只有监控平台可访问 |
| `nosources-source-map` | 只保留行列映射，不包含源码内容 |

### webpack devtool 常用配置
- 开发：`eval-source-map`（快，带完整源码）
- 生产：`hidden-source-map`（安全，配合监控平台还原）
