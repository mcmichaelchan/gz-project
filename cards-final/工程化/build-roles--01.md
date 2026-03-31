---
card_id: "326c8f25-759b-4f1f-99d0-7f56a9e3d05a#01"
source_page_id: "engineering-build-roles"
source_title: "构建工具职责比较"
source_url: ""
module: "工程化"
knowledge_type: "记忆"
importance: "3-important"
difficulty: "hard"
last_edited_at: "2026-03-20T00:00:00.000Z"
related_question_ids: []
card_title: "Vite、webpack、Rollup、esbuild、SWC、Babel 各自负责什么"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# Vite、webpack、Rollup、esbuild、SWC、Babel 各自负责什么

- **Babel** 负责语法转译和插件层级的 AST 操作，输出兼容旧浏览器的 JS，常用在构建链的 loader 级。
- **webpack** 是打包工具，负责分析依赖图、打包成 chunk、处理 asset loader/plugin、输出 bundle + manifest。
- **Rollup** 强调打包 ES 模块的 tree shaking，输出尺寸小且适合库，模块级优化好但 dev server 较弱。
- **esbuild** 是基于 Go 的 bundler/transpiler，速度极快，常用作依赖预构建或构建插件的底座。
- **SWC** 是 Rust 实现的 Babel 替代，负责快速的 parser/transpiler，常见于 Next.js、Vite 的依赖预构建。
- **Vite** 把 dev server 交给浏览器的 ESM，依赖预构建由 esbuild/SWC 处理，build 阶段则调用 Rollup 输出生产资源。
