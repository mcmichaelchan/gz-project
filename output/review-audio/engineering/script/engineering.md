# 工程化 复习音频脚本

- 主题 ID：`engineering`
- 卡片数：70
- 播放结构：问题 -> 等待 5 秒 -> 答案/思路 -> 等待 5 秒

## 卡片 1

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / **把loader引用的文件范围缩小**
- 模块：webpack / 类型：记忆

问题 1。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 把loader引用的文件范围缩小。

[停顿 5000ms]

答案 1。只包含src目录的，所以loader一定要配置include。

[停顿 5000ms]

## 卡片 2

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / **换种方式处理图片**
- 模块：webpack / 类型：记忆

问题 2。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 换种方式处理图片。

[停顿 5000ms]

答案 2。换种方式处理图片*：可以考虑在commit阶段就压缩图片，这样在编译阶段就不需要再次处理图片了。

[停顿 5000ms]

## 卡片 3

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / **减少plugin的耗损**
- 模块：webpack / 类型：记忆

问题 3。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 减少plugin的耗损。

[停顿 5000ms]

答案 3。webpack 的 plugin 会在构建的过程中加入其它的工作步骤，如果可以的话，适当地移除掉一些没有必要的 plugin。；当 mode 为production 时，webpack 会避免使用一些便于 debug 的配置，来提升构建时的速度，例如极其消耗性能的 Source Maps 支持。。

[停顿 5000ms]

## 卡片 4

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / **减少resolve的解析**
- 模块：webpack / 类型：记忆

问题 4。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 减少resolve的解析。

[停顿 5000ms]

答案 4。减少resolve的解析*：指定模块的路径、减少自动不全的后缀、避免新增默认文件。

[停顿 5000ms]

## 卡片 5

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 局限性
- 模块：webpack / 类型：记忆

问题 5。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 局限性。

[停顿 5000ms]

答案 5。但是很显然，DLLPlugin 的配置要麻烦得多，并且需要关心你公共部分代码的变化，当你升级lodash（即你的公共部分代码的内容变更）时，要重新去执行 webpack.dll.config.js 这一部分的构建，不然沿用的依旧是旧的构建结果，使用上并不如 optimization.splitChunks 来得方便。这是一种取舍，根据项目的实际情况采用合适的做法。。

[停顿 5000ms]

## 卡片 6

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 使用流程 / 创建提前编译dll的配置
- 模块：webpack / 类型：记忆

问题 6。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 使用流程 / 创建提前编译dll的配置。

[停顿 5000ms]

答案 6。这张卡内容较短，复习时可以重点回忆它的定义、适用场景和常见追问。

[停顿 5000ms]

## 卡片 7

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 使用流程 / 提前编译
- 模块：webpack / 类型：记忆

问题 7。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 使用流程 / 提前编译。

[停顿 5000ms]

答案 7。提前编译：webpack -c webpack.dll.config.js --mode production；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 8

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 使用流程 / 修改原本的webpack配置
- 模块：webpack / 类型：记忆

问题 8。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / 使用 DLLPlugin / 使用流程 / 修改原本的webpack配置。

[停顿 5000ms]

答案 8。这张卡内容较短，复习时可以重点回忆它的定义、适用场景和常见追问。

[停顿 5000ms]

## 卡片 9

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / hard-source
- 模块：webpack / 类型：记忆

问题 9。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / hard-source。

[停顿 5000ms]

答案 9。hard-source。

[停顿 5000ms]

## 卡片 10

- 标题：如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / nx
- 模块：webpack / 类型：记忆

问题 10。如何通过优化配置提升构建速度 / 核心是让webpack少干点活 / 缓存构建 / nx。

[停顿 5000ms]

答案 10。nx。

[停顿 5000ms]

## 卡片 11

- 标题：如何优化webpack配置提升页面性能 / 代码 / 按需加载代码模块: `import()`
- 模块：webpack / 类型：记忆

问题 11。如何优化webpack配置提升页面性能 / 代码 / 按需加载代码模块: import()。

[停顿 5000ms]

答案 11。使用babel需要安装 @babel/plugin-syntax-dynamic-import 插件处理该语法；外部链接。

[停顿 5000ms]

## 卡片 12

- 标题：如何优化webpack配置提升页面性能 / 代码 / 代码压缩
- 模块：webpack / 类型：记忆

问题 12。如何优化webpack配置提升页面性能 / 代码 / 代码压缩。

[停顿 5000ms]

答案 12。代码压缩：webpack4默认在production阶段会压缩JS代码，可以考虑使用插件压缩CSS和HTML（不过效果可能没有那么明显）。

[停顿 5000ms]

## 卡片 13

- 标题：如何优化webpack配置提升页面性能 / 代码 / 分离代码文件
- 模块：webpack / 类型：记忆

问题 13。如何优化webpack配置提升页面性能 / 代码 / 分离代码文件。

[停顿 5000ms]

答案 13。分离代码文件：因此当我们考虑更好地利用缓存来加速静态资源访问时，会尝试把一些公共资源单独分离开来，利用缓存加速，以避免重复的加载。除了公共的 CSS 文件或者图片资源等，当我们的 JS 代码文件过大的时候，也可以用代码文件拆分的办法来进行优化。；optimization.splitchunks[官网参考]；默认分块策略；New chunk can be shared OR modules are from the node_modules folder；New chunk would be bigger than 20kb (before min+gz)。

[停顿 5000ms]

## 卡片 14

- 标题：如何优化webpack配置提升页面性能 / 代码 / tree shaking / `sideEffects`
- 模块：webpack / 类型：记忆

问题 14。如何优化webpack配置提升页面性能 / 代码 / tree shaking / sideEffects。

[停顿 5000ms]

答案 14。sideEffects:当某个模块的 package.json 文件中有了这个声明之后，webpack 会认为这个模块没有任何副作用，只是单纯用来对外暴露模块使用，那么在打包的时候就会做一些额外的处理。；最终 webpack 不会把 lodash-es 所有的代码内容打包进来，只是打包了你用到的那两个方法，这便是sideEffffects 的作用。。

[停顿 5000ms]

## 卡片 15

- 标题：如何优化webpack配置提升页面性能 / 代码 / tree shaking / 如果你在项目中使用了 Babel 的话，要把 Babel 解析模块语法的功能关掉，在...
- 模块：webpack / 类型：记忆

问题 15。如何优化webpack配置提升页面性能 / 代码 / tree shaking / 如果你在项目中使用了 Babel 的话，要把 Babel 解析模块语法的功能关掉，在...。

[停顿 5000ms]

答案 15。如果你在项目中使用了 Babel 的话，要把 Babel 解析模块语法的功能关掉，在 .babelrc 配置中增加"modules": false 这个配置。这样可以把 import/export 的这一部分模块语法交由 webpack 处理，否则没法使用 Tree shaking 的优化。。

[停顿 5000ms]

## 卡片 16

- 标题：如何优化webpack配置提升页面性能 / 代码 / tree shaking / 为什么有时会失败？[[知乎解析](https
- 模块：webpack / 类型：记忆

问题 16。如何优化webpack配置提升页面性能 / 代码 / tree shaking / 为什么有时会失败？[[知乎解析](https。

[停顿 5000ms]

答案 16。为什么有时会失败？[知乎解析]；因为函数有副作用；babel处理ES6的类会使用_createClass方法，里面会产生副作用。如果要强制使用tree shaking，需要把babel模式设置为loose。

[停顿 5000ms]

## 卡片 17

- 标题：如何优化webpack配置提升页面性能 / 代码 / tree shaking / 在 webpack 中，只有启动了 JS 代码压缩功能（即使用 uglify）时，会...
- 模块：webpack / 类型：记忆

问题 17。如何优化webpack配置提升页面性能 / 代码 / tree shaking / 在 webpack 中，只有启动了 JS 代码压缩功能（即使用 uglify）时，会...。

[停顿 5000ms]

答案 17。tree shaking：依赖ES2015的静态结构特性，可以移除JS上下文中未引用的代码。；在 webpack 中，只有启动了 JS 代码压缩功能（即使用 uglify）时，会做 Tree shaking 的优化。。

[停顿 5000ms]

## 卡片 18

- 标题：什么是entry point
- 模块：webpack / 类型：记忆

问题 18。什么是entry point。

[停顿 5000ms]

答案 18。在多个代码模块中会有一个起始的 .js 文件，这个便是 webpack 构建的入口。如果是单页面应用，那么可能入口只有一个；如果是多个页面的项目，那么经常是一个页面会对应一个构建入口。。

[停顿 5000ms]

## 卡片 19

- 标题：什么是loader
- 模块：webpack / 类型：记忆

问题 19。什么是loader。

[停顿 5000ms]

答案 19。转换器，负责把某种文件格式的内容转换成 webpack 可以支持打包的模块。；在没有额外的loader的情况下，webpack会默认把所有依赖打包成js文件。。

[停顿 5000ms]

## 卡片 20

- 标题：什么是plugin
- 模块：webpack / 类型：记忆

问题 20。什么是plugin。

[停顿 5000ms]

答案 20。理论上可以干涉 webpack 整个构建流程，可以在流程的每一个步骤中定制自己的构建需求。。

[停顿 5000ms]

## 卡片 21

- 标题：什么是webpack-dev-server，HMR的使用与基本原理
- 模块：webpack / 类型：记忆

问题 21。什么是webpack-dev-server，HMR的使用与基本原理。

[停顿 5000ms]

答案 21。webpack-dev-server: 基于express的开发环境的服务器。；HMR: 设置webpack-dev-server为true，或者配合webpack-hot-reloading使用；HMR的原理：；HMR运行时(在浏览器）一开始会和webpack-server建立ws连接；当代码变更时，webpack-server会通知HMR运行时；HMR运行时向webpack-server请求更新数据（manifest，需要更新代码的chunks)；HMR运行时检查无误就会应用更新。

[停顿 5000ms]

## 卡片 22

- 标题：说一下loader的调用顺序
- 模块：webpack / 类型：记忆

问题 22。说一下loader的调用顺序。

[停顿 5000ms]

答案 22。应用顺序：通过enforce字段规定顺序。所有的 loader 按照前置 -> 行内 -> 普通 -> 后置的顺序执行。loader 是以数组内 相反 的顺序执行的。。

[停顿 5000ms]

## 卡片 23

- 标题：bundle, chunk 和 module有什么区别
- 模块：webpack / 类型：记忆

问题 23。bundle, chunk 和 module有什么区别。

[停顿 5000ms]

答案 23。bundle, chunk 和 module 什么区别；module: 每一个源代码文件（如 foo.js）被视为一个 module，包含它的导入/导出以及逻辑。；chunk: webpack 会将互相依赖的 modules 组合成 chunk。chunk 描述的是“哪些 module 一起打包”，通常会对应一个 entry（如 main）或动态 import()。；bundle: chunk 最终被写入磁盘的单个输出文件（main.js、vendor.js）。一个 bundle 就是一个 chunk（或多个 chunk）的物理表示。；举例。

[停顿 5000ms]

## 卡片 24

- 标题：css-loader和style-loader的区别
- 模块：webpack / 类型：记忆

问题 24。css-loader和style-loader的区别。

[停顿 5000ms]

答案 24。css-loader：负责解析 CSS 代码，主要是为了处理 CSS 中的依赖；style-loader：会将 css-loader 解析的结果转变成 JS 代码。

[停顿 5000ms]

## 卡片 25

- 标题：webpack的一些重要概念 / 重要概念 / Chunk，即用于表示 chunk 的类，对于构建时需要的 chunk 对象由 Co...
- 模块：webpack / 类型：记忆

问题 25。webpack的一些重要概念 / 重要概念 / Chunk，即用于表示 chunk 的类，对于构建时需要的 chunk 对象由 Co...。

[停顿 5000ms]

答案 25。Chunk，即用于表示 chunk 的类，对于构建时需要的 chunk 对象由 Compilation 创建后保存管理。

[停顿 5000ms]

## 卡片 26

- 标题：webpack的一些重要概念 / 重要概念 / Compilation，由 Compiler 实例化，**存储构建过程中各流程使用到...
- 模块：webpack / 类型：记忆

问题 26。webpack的一些重要概念 / 重要概念 / Compilation，由 Compiler 实例化，**存储构建过程中各流程使用到...。

[停顿 5000ms]

答案 26。Compilation，由 Compiler 实例化，存储构建过程中各流程使用到的数据，用于控制这些数据的变化。一个 compilation对象表现了当前的模块资源、编译生成资源、变化的文件、以及被跟踪依赖的状态信息。compilation 对象也提供了很多关键步骤的回调，以供插件做自定义处理时选择使用。。

[停顿 5000ms]

## 卡片 27

- 标题：webpack的一些重要概念 / 重要概念 / Compiler，webpack 的运行入口，实例化时**定义 webpack 构建...
- 模块：webpack / 类型：记忆

问题 27。webpack的一些重要概念 / 重要概念 / Compiler，webpack 的运行入口，实例化时**定义 webpack 构建...。

[停顿 5000ms]

答案 27。Compiler，webpack 的运行入口，实例化时定义 webpack 构建主要流程，同时创建构建时使用的核心对象 compilation。

[停顿 5000ms]

## 卡片 28

- 标题：webpack的一些重要概念 / 重要概念 / Dependency，**解析时用于保存代码模块对应的依赖使用的对象**
- 模块：webpack / 类型：记忆

问题 28。webpack的一些重要概念 / 重要概念 / Dependency，解析时用于保存代码模块对应的依赖使用的对象。

[停顿 5000ms]

答案 28。Dependency，解析时用于保存代码模块对应的依赖使用的对象。

[停顿 5000ms]

## 卡片 29

- 标题：webpack的一些重要概念 / 重要概念 / Module，用于表示代码模块的类，衍生出很多子类用于处理不同的情况，**关于代码模...
- 模块：webpack / 类型：记忆

问题 29。webpack的一些重要概念 / 重要概念 / Module，用于表示代码模块的类，衍生出很多子类用于处理不同的情况，**关于代码模...。

[停顿 5000ms]

答案 29。Module，用于表示代码模块的类，衍生出很多子类用于处理不同的情况，关于代码模块的所有信息都会存在 Module 实例中，例如 dependencies 记录代码模块的依赖等。

[停顿 5000ms]

## 卡片 30

- 标题：webpack的一些重要概念 / 重要概念 / Parser，其中相对复杂的一个部分，**基于 acorn 来分析 AST 语法树，...
- 模块：webpack / 类型：记忆

问题 30。webpack的一些重要概念 / 重要概念 / Parser，其中相对复杂的一个部分，**基于 acorn 来分析 AST 语法树，...。

[停顿 5000ms]

答案 30。Parser，其中相对复杂的一个部分，基于 acorn 来分析 AST 语法树，解析出代码模块的依赖。

[停顿 5000ms]

## 卡片 31

- 标题：webpack的一些重要概念 / 重要概念 / Template，**生成最终代码要使用到的代码模板**，像上述提到的**胶水代码*...
- 模块：webpack / 类型：记忆

问题 31。webpack的一些重要概念 / 重要概念 / Template，生成最终代码要使用到的代码模板，像上述提到的*胶水代码...。

[停顿 5000ms]

答案 31。Template，生成最终代码要使用到的代码模板，像上述提到的胶水代码就是用对应的 Template来生成。

[停顿 5000ms]

## 卡片 32

- 标题：ESM 和 CJS 在 Node 与浏览器里的差异
- 模块：工程化 / 类型：记忆

问题 32。ESM 和 CJS 在 Node 与浏览器里的差异。

[停顿 5000ms]

答案 32。加载机制：CJS 是同步 require，只能在执行期调用；ESM 是静态 import，在解析阶段确定依赖。；执行时机：CJS 运行时会执行模块顶层代码；ESM 则先分析依赖树后再异步执行，允许循环引用在 live binding 下工作。；默认导出 vs 命名导出：CJS 导出值可以任意类型；ESM 支持多个 export 并保持引用，适合 tree shaking。；Node 支持：Node 需要 .mjs 或 package.json 中 "type":"module" 声明才能当作 ESM，默认是 CJS；浏览器原生只支持 ESM，但 bundler 能编译到 CJS/CJS 兼容。。

[停顿 5000ms]

## 卡片 33

- 标题：Monorepo 和 pnpm workspace 的价值与代价
- 模块：工程化 / 类型：记忆

问题 33。Monorepo 和 pnpm workspace 的价值与代价。

[停顿 5000ms]

答案 33。价值：统一依赖版本、共享模块、统一 lint/test/CI 过程，路由跨包、复用工具链更容易。；pnpm workspace：用硬链接共享 node_modules，安装速度大幅提升，避免重复依赖；支持 workspace:* 之间的本地引用。；代价：单个版本变更可能影响多个包；需要额外的构建策略（bazel/lerna）隔离；CI 需要避免每个包全量重跑。。

[停顿 5000ms]

## 卡片 34

- 标题：package.json 中 main/module/exports/types/browser 有什么区别
- 模块：工程化 / 类型：记忆

问题 34。package.json 中 main/module/exports/types/browser 有什么区别。

[停顿 5000ms]

答案 34。main: Node 解析入口，CommonJS 优先加载；module：向支持 ESM 的 bundler 提供 ES 模块版本。；exports: 细粒度控制入口路径，支持条件导出（import vs require）；没有 exports 时会退回 main/module。；types: 指向 .d.ts 类型声明文件，TS 解析器用它而非 .js；通常与 module 配合。；browser: 提供专门给浏览器打包的替代路径（可用于 shim Node API），Bundlers 会优先读取。。

[停顿 5000ms]

## 卡片 35

- 标题：Source Map 的作用、线上风险与治理
- 模块：工程化 / 类型：记忆

问题 35。Source Map 的作用、线上风险与治理。

[停顿 5000ms]

答案 35。作用：定位编译/压缩后的代码，浏览器在 devtools 能把报错映射回源代码，便于定位 bug 和断点调试。；风险：泄露原始源码结构，攻击者可还原开发代码；也可能暴露敏感注释、API 路径。；治理：生产环境只对授权用户开放 source map；通过 devtool 控制生成级别，例如 hidden-source-map 排除 StackTrace；或深度混淆后再发布。。

[停顿 5000ms]

## 卡片 36

- 标题：Tree Shaking 生效的前提是什么
- 模块：工程化 / 类型：记忆

问题 36。Tree Shaking 生效的前提是什么。

[停顿 5000ms]

答案 36。必须使用 ES 模块（import/export），因为 tree shaking 基于静态分析语法来判断未使用的 export。；输出模块需要是静态可分析的，不能在运行时动态构造 module.exports 或 export *。；代码不能有副作用：被抛弃的模块不能改变全局状态，否则 bundler 会保留它。；构建链要走 production 模式：只有压缩/优化阶段才会开启 dead code elimination。；生产 bundle 需要开启 module scope 的 tree shaking、sideEffects: false 或 .sideEffects 条目提示哪些文件可以删。。

[停顿 5000ms]

## 卡片 37

- 标题：Vite 为什么比 webpack 冷启动更快
- 模块：工程化 / 类型：记忆

问题 37。Vite 为什么比 webpack 冷启动更快。

[停顿 5000ms]

答案 37。Vite 采用原生 ESM + 浏览器原生模块加载，冷启动时只编译当前请求的文件；webpack 需要先解析整个依赖图再打包。；Vite 的 dev server 用 esbuild 做依赖预构建，生成缓存模块后，每次初次访问只需返回已经编译好的模块。；webpack dev mode 仍然需要走 loader 转换、chunk 化、runtime 注入等完整流程，时间支出集中在构建阶段而非请求阶段。；总结：Vite 把构建前置到依赖预构建/按需编译，webpack 则在每次冷启动都执行整包流程，因此 Vite 冷启动更快。。

[停顿 5000ms]

## 卡片 38

- 标题：Vite、webpack、Rollup、esbuild、SWC、Babel 各自负责什么
- 模块：工程化 / 类型：记忆

问题 38。Vite、webpack、Rollup、esbuild、SWC、Babel 各自负责什么。

[停顿 5000ms]

答案 38。Babel 负责语法转译和插件层级的 AST 操作，输出兼容旧浏览器的 JS，常用在构建链的 loader 级。；webpack 是打包工具，负责分析依赖图、打包成 chunk、处理 asset loader/plugin、输出 bundle + manifest。；Rollup 强调打包 ES 模块的 tree shaking，输出尺寸小且适合库，模块级优化好但 dev server 较弱。；esbuild 是基于 Go 的 bundler/transpiler，速度极快，常用作依赖预构建或构建插件的底座。；SWC 是 Rust 实现的 Babel 替代，负责快速的 parser/transpiler，常见于 Next.js、Vite 的依赖预构建。。

[停顿 5000ms]

## 卡片 39

- 标题：简述webpack的运行流程 / webpack运行流程 / 编译
- 模块：webpack / 类型：记忆

问题 39。简述webpack的运行流程 / webpack运行流程 / 编译。

[停顿 5000ms]

答案 39。编译：从 Entry 发出，针对每个 Module 串行调用对应的 Loader 去翻译文件内容，再找到该 Module 依赖的 Module，递归地进行编译处理。；buildModule；执行 compilation.buildModule 这个方法；调用自身的 runLoaders 方法；处理完模块代码自身的转换后，还有相当重要的一步是调用 Parser 的实例来解析自身依赖的模块，解析后的结果存放在module.dependencies 中，首先保存的是依赖的路径，后续会经由compilation.processModuleDependencies 方法，再来处理各个依赖模块，递归地去建立整个依赖关系树。

[停顿 5000ms]

## 卡片 40

- 标题：简述webpack的运行流程 / webpack运行流程 / 初始化
- 模块：webpack / 类型：记忆

问题 40。简述webpack的运行流程 / webpack运行流程 / 初始化。

[停顿 5000ms]

答案 40。初始化：启动构建，读取与合并配置参数，加载 Plugin，实例化 Compiler。。

[停顿 5000ms]

## 卡片 41

- 标题：简述webpack的运行流程 / webpack运行流程 / 输出
- 模块：webpack / 类型：记忆

问题 41。简述webpack的运行流程 / webpack运行流程 / 输出。

[停顿 5000ms]

答案 41。输出：对编译后的 Module 组合成 Chunk，把 Chunk 转换成文件，输出到本地。。

[停顿 5000ms]

## 卡片 42

- 标题：简述webpack是如何解析模块路径的
- 模块：webpack / 类型：记忆

问题 42。简述webpack是如何解析模块路径的。

[停顿 5000ms]

答案 42。内部有enhanced-resolve模块负责解析（nodejs的增强版本）；模块解析规则；相对路径；查找相对当前模块的路径下是否有对应文件或文件夹；是文件则直接加载；是文件夹则继续查找文件夹下的 package.json 文件；有 package.json 文件则按照文件中 main 字段的文件名来查找文件；无 package.json 或者无 main 字段则查找 index.js 文件。

[停顿 5000ms]

## 卡片 43

- 标题：一些常用的plugin
- 模块：webpack / 类型：记忆

问题 43。一些常用的plugin。

[停顿 5000ms]

答案 43。常用plugin；DefinePlugin：定义全局变量；copy-webpack-plugin：把一些不需要编译的文件拷贝过去；provideplugin: 自定义导入模块；ignorePlugin：用于忽略模块的某些文件（比如moment.js的国际化）。

[停顿 5000ms]

## 卡片 44

- 标题：在webpack配置中resolve与module分别配置的内容是？
- 模块：webpack / 类型：记忆

问题 44。在webpack配置中resolve与module分别配置的内容是？。

[停顿 5000ms]

答案 44。resolve: 如何解析依赖；module：determine how the different types of modules within a project will be treated。loader就是在module.rules中配置的。

[停顿 5000ms]

## 卡片 45

- 标题：webpack的本质 / JS Bundler: webpack 本质上就是一个 JS Module Bundler / 然后将依赖的代码模块组合在一起，提供一些胶水代码让多个代码模块可以协同工作，相互引用
- 模块：webpack / 类型：记忆

问题 45。webpack的本质 / JS Bundler: webpack 本质上就是一个 JS Module Bundler / 然后将依赖的代码模块组合在一起，提供一些胶水代码让多个代码模块可以协同工作，相互引用。

[停顿 5000ms]

答案 45。webpack 会利用JavaScript Function 的特性提供一些代码来将各个模块整合到一起，即是将每一个模块包装成一个 JSFunction，提供一个引用依赖模块的方法，如下面例子中的 webpack__require ，这样做，既可以避免变量相互干扰，又能够有效控制执行顺序。

[停顿 5000ms]

## 卡片 46

- 标题：webpack的本质 / JS Bundler: webpack 本质上就是一个 JS Module Bundler / bundler 从一个构建入口出发，解析代码，分析出代码模块依赖关系
- 模块：webpack / 类型：记忆

问题 46。webpack的本质 / JS Bundler: webpack 本质上就是一个 JS Module Bundler / bundler 从一个构建入口出发，解析代码，分析出代码模块依赖关系。

[停顿 5000ms]

答案 46。外部链接；可以使用现成的AST工具来分析。

[停顿 5000ms]

## 卡片 47

- 标题：发版后白屏率突然升高，第一时间怎么止损和定位
- 模块：工程化 / 类型：记忆

问题 47。发版后白屏率突然升高，第一时间怎么止损和定位。

[停顿 5000ms]

答案 47。先止损，再定位；如果有 Feature Flag，先关闭新功能。；如果是版本级问题，立即回滚 HTML 或资源清单。；暂停继续放量，避免灰度扩大。；重点排查方向；静态资源 404/403：发布后资源路径、CDN、权限是否错了。；入口 HTML 与资源版本不一致：HTML 引用了不存在的 hash 文件。；JS 启动错误：新版本脚本在启动阶段抛错，导致应用没挂起来。。

[停顿 5000ms]

## 卡片 48

- 标题：灰度发布、Feature Flag、A/B Test 有什么区别
- 模块：工程化 / 类型：记忆

问题 48。灰度发布、Feature Flag、A/B Test 有什么区别。

[停顿 5000ms]

答案 48。灰度发布、Feature Flag、A/B Test 的区别；灰度发布：同一份新代码只给部分用户、机器或流量放量，目的是降低上线风险。；Feature Flag：功能开关，同一版本里可以动态开启或关闭某个能力，目的是控制功能暴露和快速止损。；A/B Test：把用户分到不同实验组，对比点击率、转化率等指标，目的是验证哪种方案更优。；三者关系；灰度发布关注“版本是否安全”。；Feature Flag 关注“功能能否随时开关”。；A/B Test 关注“方案哪种更有效”。。

[停顿 5000ms]

## 卡片 49

- 标题：前端监控体系怎么设计，至少要覆盖哪些信号
- 模块：工程化 / 类型：记忆

问题 49。前端监控体系怎么设计，至少要覆盖哪些信号。

[停顿 5000ms]

答案 49。前端监控体系怎么设计；先说结论：不要把“监控”理解成只抓 window.onerror。一个能用于真实排障的前端监控体系，至少要覆盖下面四类信号，并且把它们和版本、路由、用户会话关联起来。；至少要覆盖的信号；错误：JS 异常、unhandledrejection、资源加载失败、接口失败。；性能：LCP、CLS、INP、首屏时间、白屏时间、长任务、慢接口。；行为：PV、路由切换、关键按钮点击、核心转化漏斗。；上下文：release 版本、页面路由、设备/浏览器、网络环境、用户 ID（脱敏）、traceId/requestId。；一条完整链路长什么样。

[停顿 5000ms]

## 卡片 50

- 标题：前端静态资源版本治理与回滚怎么做
- 模块：工程化 / 类型：记忆

问题 50。前端静态资源版本治理与回滚怎么做。

[停顿 5000ms]

答案 50。核心原则；静态资源文件名必须带 hash，做到内容变更即 URL 变更。；index.html 或入口清单决定当前版本引用哪一批资源。；旧资源不能在新版本刚上线时立刻删掉，要保留一段时间给旧 HTML 和用户缓存兜底。；为什么这样设计；回滚时通常只需要把入口 HTML 或资源清单切回旧版本。；如果旧资源已经被删了，用户拿到旧 HTML 但加载不到旧 JS/CSS，就会直接白屏。；额外注意。

[停顿 5000ms]

## 卡片 51

- 标题：前端线上报错如何借助 Source Map 回溯源码
- 模块：工程化 / 类型：记忆

问题 51。前端线上报错如何借助 Source Map 回溯源码。

[停顿 5000ms]

答案 51。核心思路是：线上只上报压缩后的错误栈，但用同版本的 source map 在私有环境里做还原。；推荐做法；构建时生成 hidden-source-map 或类似的私有 source map。；把 source map 按 release 版本上传到内部存储，不公开放在 CDN。；监控平台上报错误时，带上文件名、行列号、版本号。；服务端按版本找到对应 source map，把压缩栈还原成源码位置。；关键注意点；版本号必须对齐：没有 release 维度，就很容易拿错 map。。

[停顿 5000ms]

## 卡片 52

- 标题：HTML、接口、静态资源缓存应该怎么分层设计
- 模块：工程化 / 类型：记忆

问题 52。HTML、接口、静态资源缓存应该怎么分层设计。

[停顿 5000ms]

答案 52。这是很高频的架构题，关键点是：不同层的数据变化频率不同，缓存策略不能一刀切。；常见分层策略；HTML：通常不做长时间强缓存，常见做法是 no-cache 或很短的 TTL，然后让浏览器每次重新验证。；静态资源：文件名带 hash，配合 Cache-Control: max-age=31536000, immutable，让浏览器和 CDN 长时间缓存。；接口数据：按业务拆分。公共且变化慢的数据可加 CDN/边缘缓存；强个性化数据谨慎缓存；列表接口可做短缓存或服务端聚合。；为什么 HTML 和静态资源要区别对待；HTML 决定页面引用哪个资源版本，变化频率高。；JS/CSS/图片一旦带 hash，就可以长期缓存，因为内容变了文件名也会变。。

[停顿 5000ms]

## 卡片 53

- 标题：RUM 和 Lighthouse 有什么区别，线上该看哪个
- 模块：工程化 / 类型：记忆

问题 53。RUM 和 Lighthouse 有什么区别，线上该看哪个。

[停顿 5000ms]

答案 53。RUM 和 Lighthouse 有什么区别；Lighthouse：实验室指标，通常在固定设备、固定网络、固定脚本下跑一次，适合本地优化和发版前比对。；RUM（Real User Monitoring）：真实用户指标，采集线上不同设备、网络、地区下的真实访问表现，适合看真实体验和波动趋势。；该怎么用；做开发优化时，先看 Lighthouse，因为可复现、便于对比。；上线后看效果时，更应该看 RUM，因为用户未必用的是你的开发机和理想网络。；两者冲突时，排障优先相信 RUM；Lighthouse 更像“体检”，RUM 更像“真实病历”。；面试答法。

[停顿 5000ms]

## 卡片 54

- 标题：说一下常见文件类型对应的loader / 不同资源 / 构建CSS
- 模块：webpack / 类型：记忆

问题 54。说一下常见文件类型对应的loader / 不同资源 / 构建CSS。

[停顿 5000ms]

答案 54。相关loader和plugin；css-loader：负责解析 CSS 代码，主要是为了处理 CSS 中的依赖；style-loader：会将 css-loader 解析的结果转变成 JS 代码；extract-text-webpack-plugin：将css从HTMLstyle中提取到单独的css文件；MiniCssExtractPlugin：同类型插件。

[停顿 5000ms]

## 卡片 55

- 标题：说一下常见文件类型对应的loader / 不同资源 / 关联HTML
- 模块：webpack / 类型：记忆

问题 55。说一下常见文件类型对应的loader / 不同资源 / 关联HTML。

[停顿 5000ms]

答案 55。关联HTML：让HTML关联构建产物，使用html-webpack-plugin。

[停顿 5000ms]

## 卡片 56

- 标题：说一下常见文件类型对应的loader / 不同资源 / 静态文件: file-loader
- 模块：webpack / 类型：记忆

问题 56。说一下常见文件类型对应的loader / 不同资源 / 静态文件: file-loader。

[停顿 5000ms]

答案 56。直接copy。

[停顿 5000ms]

## 卡片 57

- 标题：说一下常见文件类型对应的loader / 不同资源 / babel: babel-loader
- 模块：webpack / 类型：记忆

问题 57。说一下常见文件类型对应的loader / 不同资源 / babel: babel-loader。

[停顿 5000ms]

答案 57。babel: babel-loader。

[停顿 5000ms]

## 卡片 58

- 标题：说一下常见文件类型对应的loader / 不同资源 / CSS预处理器
- 模块：webpack / 类型：记忆

问题 58。说一下常见文件类型对应的loader / 不同资源 / CSS预处理器。

[停顿 5000ms]

答案 58。less: less-loader。

[停顿 5000ms]

## 卡片 59

- 标题：说一下常见文件类型对应的loader / 不同资源 / typescript
- 模块：webpack / 类型：记忆

问题 59。说一下常见文件类型对应的loader / 不同资源 / typescript。

[停顿 5000ms]

答案 59。typescript: [官方指引]。

[停顿 5000ms]

## 卡片 60

- 标题：自定义loader / 自定义：本质上是一个函数 / loader 函数接受的参数 / `content` 是模块内容，但不仅限于字符串，也可以是 buffffer，例如一...
- 模块：webpack / 类型：记忆

问题 60。自定义loader / 自定义：本质上是一个函数 / loader 函数接受的参数 / content 是模块内容，但不仅限于字符串，也可以是 buffffer，例如一...。

[停顿 5000ms]

答案 60。loader 函数接受的参数： content, map, meta；content 是模块内容，但不仅限于字符串，也可以是 buffffer，例如一些图片或者字体等文件。

[停顿 5000ms]

## 卡片 61

- 标题：自定义loader / 自定义：本质上是一个函数 / loader 函数接受的参数 / `map` 则是 sourcemap 对象
- 模块：webpack / 类型：记忆

问题 61。自定义loader / 自定义：本质上是一个函数 / loader 函数接受的参数 / map 则是 sourcemap 对象。

[停顿 5000ms]

答案 61。map 则是 sourcemap 对象。

[停顿 5000ms]

## 卡片 62

- 标题：自定义loader / 自定义：本质上是一个函数 / loader 函数接受的参数 / `meta` 是其他的一些元数据
- 模块：webpack / 类型：记忆

问题 62。自定义loader / 自定义：本质上是一个函数 / loader 函数接受的参数 / meta 是其他的一些元数据。

[停顿 5000ms]

答案 62。meta 是其他的一些元数据。

[停顿 5000ms]

## 卡片 63

- 标题：自定义loader / 自定义：本质上是一个函数 / loader上下文
- 模块：webpack / 类型：记忆

问题 63。自定义loader / 自定义：本质上是一个函数 / loader上下文。

[停顿 5000ms]

答案 63。loader上下文：this 是作为 loader 运行时数据和调用方法的补充载体。

[停顿 5000ms]

## 卡片 64

- 标题：自定义plugin
- 模块：webpack / 类型：记忆

问题 64。自定义plugin。

[停顿 5000ms]

答案 64。自定义：本质是一个类，核心是apply方法。在 compiler 对象实例上注册各种事件钩子函数，来影响 webpack 的所有构建流程。；可以使用的事件钩子；钩子类型；同步：tap；异步：tapAaync；promise：tapPromise。

[停顿 5000ms]

## 卡片 65

- 标题：Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / commonJs 模块调用 commonJs 模块
- 模块：webpack / 类型：记忆

问题 65。Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / commonJs 模块调用 commonJs 模块。

[停顿 5000ms]

答案 65。commonJs 模块会原样输出。

[停顿 5000ms]

## 卡片 66

- 标题：Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / commonJs 模块引用 es6 模块
- 模块：webpack / 类型：记忆

问题 66。Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / commonJs 模块引用 es6 模块。

[停顿 5000ms]

答案 66。es6 模块编译后会添加{ esmodule: true}。如果被调用的 e6 模块中恰好有 export default 语句，那么编译后的 es6 模块将会添加 default 属性。。

[停顿 5000ms]

## 卡片 67

- 标题：Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Es6 模块调用 commonJs 模块
- 模块：webpack / 类型：记忆

问题 67。Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Es6 模块调用 commonJs 模块。

[停顿 5000ms]

答案 67。可以直接使用 commonJs 模块，commonJs 模块将不会被 webpack 的模块系统编译而是会原样输出，并且 commonJs 模块没有 default 属性。

[停顿 5000ms]

## 卡片 68

- 标题：Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Es6 模块调用 es6 模块
- 模块：webpack / 类型：记忆

问题 68。Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Import 和 CommonJS 在 webpack 打包过程中有什么不同 / Es6 模块调用 es6 模块。

[停顿 5000ms]

答案 68。被调用的 es6 模块不会添加{ esmodule: true｝，只有调用者才会添加{ esmodule: true｝，并且可以进行 tree- shaking 操作，如果被调用的 e6 模块只是 Import 进来，但是并没有被用到，那么被调用的 es6 模块将会被标记为/* unused harmony default export /，在压缩时此模块将会被删除（例外：如果被调用的 es6 模块里有立即执行语句，那么这些语句将会被保留）。

[停顿 5000ms]

## 卡片 69

- 标题：webpack配置常见的环境差异
- 模块：webpack / 类型：记忆

问题 69。webpack配置常见的环境差异。

[停顿 5000ms]

答案 69。常见环境差异配置；生产环境可能需要分离 CSS 成单独的文件，以便多个页面共享同一个 CSS 文件；生产环境需要压缩 HTML/CSS/JS 代码；生产环境需要压缩图片；开发环境需要生成 sourcemap 文件；开发环境需要打印 debug 信息；开发环境需要 live reload 或者 hot reload 的功能。

[停顿 5000ms]

## 卡片 70

- 标题：什么是output
- 模块：webpack / 类型：记忆

问题 70。什么是output。

[停顿 5000ms]

答案 70。output：指 webpack 最终构建出来的静态文件，可以通过设置配置输出的格式。
