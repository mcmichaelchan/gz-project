---
card_id: "e1a71712-60d3-4d42-b4d1-ffa92d552a4e#01"
source_page_id: "engineering-vite-speed"
source_title: "Vite 比 webpack 冷启动快的原因"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "medium"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "Vite 为什么比 webpack 冷启动更快"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# Vite 为什么比 webpack 冷启动更快

- Vite 采用原生 ESM + 浏览器原生模块加载，冷启动时只编译当前请求的文件；webpack 需要先解析整个依赖图再打包。
- Vite 的 dev server 用 esbuild 做依赖预构建，生成缓存模块后，每次初次访问只需返回已经编译好的模块。
- webpack dev mode 仍然需要走 loader 转换、chunk 化、runtime 注入等完整流程，时间支出集中在构建阶段而非请求阶段。
- 总结：Vite 把构建前置到依赖预构建/按需编译，webpack 则在每次冷启动都执行整包流程，因此 Vite 冷启动更快。
