# 测试 复习音频脚本

- 主题 ID：`testing`
- 卡片数：3
- 播放结构：问题 -> 等待 5 秒 -> 答案/思路 -> 等待 5 秒

## 卡片 1

- 标题：单元测试、集成测试、E2E 测试区别
- 模块：测试 / 类型：记忆

问题 1。单元测试、集成测试、E2E 测试区别。

[停顿 5000ms]

答案 1。三类测试的重点和粒度；单元测试：只测试单个函数或组件的行为（例如 React hook），侧重纯逻辑；运行快，适合在 CI 里大量执行。；集成测试：测试多个组件/模块组合后是否协作正常，比如组件渲染后是否正确调用 API mock，确保边界契合。；E2E 测试：从用户角度操作整个应用（点击、表单、导航），通常使用 Playwright/Cypress；覆盖真实浏览器场景，但慢且易脆弱。；组织方式：多写单元、关键场景用集成，最少量 E2E 覆盖关键业务，保证效率与覆盖率平衡。。

[停顿 5000ms]

## 卡片 2

- 标题：前端如何 mock 网络请求
- 模块：测试 / 类型：记忆

问题 2。前端如何 mock 网络请求。

[停顿 5000ms]

答案 2。Mock 请求策略；在单元测试中：用 jest.mock('axios') / vi.mock('@/api') 替换模块，使请求返回可控数据，避免真实 HTTP。；使用 MSW（Mock Service Worker）：在开发或测试环境挂载 service worker 拦截 fetch/xhr，能模拟网络响应且保持真实 http API surface。；Playwright/Puppeteer：通过 page.route 或 page.on('request') 拦截请求，模拟不同状态码或延迟，用于 E2E 预测异常流程。；关键原则：mock 必须可回收，尽量模拟真实响应结构，并在测试后 restore，避免污染其他测试。。

[停顿 5000ms]

## 卡片 3

- 标题：Jest、Vitest、Playwright 适合什么
- 模块：测试 / 类型：记忆

问题 3。Jest、Vitest、Playwright 适合什么。

[停顿 5000ms]

答案 3。框架定位；Jest：Facebook 出品，专注 JS 单元/集成，内置 mock、快照；适合 React 组件、node 逻辑。；Vitest：基于 Vite，启动更快、支持 ESM；适合现代前端项目，能复用 Vite 配置，调试体验更顺滑。；Playwright：微软主导的 E2E 自动化，跨浏览器（Chromium/WebKit/Firefox）支持强，适合交付级 UI 测试。；实践建议：主干逻辑用 Jest/Vitest，E2E 场景用 Playwright；Vitest 与 Playwright 可共享 Typescript/Vite 配置。。
