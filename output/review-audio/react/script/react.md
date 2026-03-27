# React 复习音频脚本

- 主题 ID：`react`
- 卡片数：37
- 播放结构：问题 -> 等待 5 秒 -> 答案/思路 -> 等待 5 秒

## 卡片 1

- 标题：简述react逻辑抽象演变
- 模块：react / 类型：记忆

问题 1。简述react逻辑抽象演变。

[停顿 5000ms]

答案 1。Mixin；缺点；破坏原有组件的封装；命名可能会有冲突；增加了复杂性：mixin之间会相互依赖耦合；HoC；优点；对比mixins，不会相互依赖耦合。

[停顿 5000ms]

## 卡片 2

- 标题：什么是合成事件？
- 模块：react / 类型：未知

问题 2。什么是合成事件？。

[停顿 5000ms]

答案 2。什么是合成事件；为了抹平API与兼容性问题，React基于Virtual Dom实现了一个事件系统，和原生浏览器事件拥有同样的接口，同样支持冒泡。；实现原理；事件委派：在根元素上（以前是document）添加统一的事件监听函数，可以实现内存优化的效果。。

[停顿 5000ms]

## 卡片 3

- 标题：说说redux中间件的原理
- 模块：react / 类型：记忆

问题 3。说说redux中间件的原理。

[停顿 5000ms]

答案 3。给dispatch增加功能；直接替换原来的dispatch；helper函数来替换dispatch的步骤；去除替换store.dispatch的逻辑，改为传入next。

[停顿 5000ms]

## 卡片 4

- 标题：说一下react hooks的原理 / 常见问题
- 模块：react / 类型：记忆

问题 4。说一下react hooks的原理 / 常见问题。

[停顿 5000ms]

答案 4。为什么会产生Capture Value特性？；什么是Capture Value特性：如果在useEffect/useCallback中使用setTimeout的话，如果在倒计时过程中修改了state，setTimeout内的state不会变化。；原因：每一次 ReRender 的时候，都是重新去执行函数组件了，对于之前已经执行过的函数组件，并不会做任何操作。；解决办法：使用useRef，因为指向同一片内存空间。。

[停顿 5000ms]

## 卡片 5

- 标题：说一下react hooks的原理 / 核心原理
- 模块：react / 类型：记忆

问题 5。说一下react hooks的原理 / 核心原理。

[停顿 5000ms]

答案 5。把纯函数不纯粹的部分（持久的状态）保存在全局。

[停顿 5000ms]

## 卡片 6

- 标题：为什么 Hooks 不能放在条件、循环或嵌套函数里？
- 模块：react / 类型：记忆

问题 6。为什么 Hooks 不能放在条件、循环或嵌套函数里？。

[停顿 5000ms]

答案 6。React 依赖 Hook 调用顺序保持一致才能把 state/fiber 对应，如果调用顺序因条件改变，内部索引就错乱。；规则和原因：；React 用一个固定的“call stack”编号 Hook，条件、循环或嵌套函数会改变执行次数或顺序，造成状态错配。；因此只能在组件顶层（无条件、无循环）调用 Hook；不能在事件回调、普通函数或早返回的语句中使用。；若确实需要“有时使用”，可以在 Hook 内判断逻辑，调用 Hook 后再根据条件决定是否执行副作用。；举例：；错误写法：if (ready) useEffect(...)。；正确写法：useEffect(() => { if (!ready) return; ... }, [ready])。。

[停顿 5000ms]

## 卡片 7

- 标题：为什么 useEffect 会拿到旧值（stale closure），怎么排查
- 模块：react / 类型：记忆

问题 7。为什么 useEffect 会拿到旧值（stale closure），怎么排查。

[停顿 5000ms]

答案 7。为什么 useEffect 会拿到旧值（stale closure），怎么排查？；useEffect 内部的函数在创建时会捕获当时的 props/state，后续更新如果不包含依赖就不会重新创建，因此会访问旧值。；排查技巧：；先看依赖数组：如果省略 value，effect 使用的 value 会保持最初引用。；用 useEffect(() => { console.log(counter); }, [counter]) 强制依赖，若输出仍旧不更新，说明闭包层级更深。；解决方案：；把依赖项补齐，React 会在依赖变化时重新创建 effect。；通过 useRef 保存最新值，并在 effect 中读取 ref.current，避免创建新的 effect 也能访问最新状态。。

[停顿 5000ms]

## 卡片 8

- 标题：CSR/SSR/SSG/ISR 在渲染流程上有什么区别？
- 模块：react / 类型：记忆

问题 8。CSR/SSR/SSG/ISR 在渲染流程上有什么区别？。

[停顿 5000ms]

答案 8。CSR（Client-side Rendering）：页面 HTML 由浏览器下载 JS bundle，运行后才挂载 DOM，首屏依赖包大小。；SSR（Server-side Rendering）：每次请求服务器渲染完整 HTML 交给浏览器，适合 SEO 和首屏快；需要服务器资源。；SSG（Static Site Generation）：构建时预渲染所有页面成静态 HTML，适合内容不变的页面，部署后直接返还静态文件。；ISR（Incremental Static Regeneration）：由 SSG 衍生，允许在一定 revalidate 间隔后后台再生成新页面，旧版本继续服务。；选取标准：；动态数据多、个性化：选 SSR。；内容不变、想优异性能：选 SSG/ISR。。

[停顿 5000ms]

## 卡片 9

- 标题：Error Boundary 能捕获哪些错误？哪些不能？
- 模块：react / 类型：记忆

问题 9。Error Boundary 能捕获哪些错误？哪些不能？。

[停顿 5000ms]

答案 9。Error Boundary 捕获其子组件渲染、生命周期、构造函数抛出的运行时错误并展示替代 UI。；可捕获：；渲染阶段抛出的异常（包括组件 render、constructor、生命周期）。；子组件中的 async 错误只要通过 throw 抛出（非 Promise 直接 reject）也能捕获。；无法捕获：；事件处理函数的异常（需手动 try/catch 或 onError）。；异步回调（setTimeout/PromiseReject）抛出的错误。；服务端渲染开始或 useEffect 内部抛出的异常也不会由 Error Boundary 捕获。。

[停顿 5000ms]

## 卡片 10

- 标题：React 18 的自动批处理、startTransition、useDeferredValue 各自解决什么问题？
- 模块：react / 类型：记忆

问题 10。React 18 的自动批处理、startTransition、useDeferredValue 各自解决什么问题？。

[停顿 5000ms]

答案 10。自动批处理（Automatic Batching）：React 18 在多个更新、事件、定时器等里默认合并 state updates，减少重复渲染，避免手动合并 setState。；startTransition：用于标记低优先级更新（如文本过滤）为“可中断”，让 React 优先完成高优先任务（输入/点击），防止界面掉帧。；useDeferredValue：把某个值推迟到浏览器空闲期，配合列表或过滤显示使用，使得输入保持交互响应 while 渐进更新不阻塞主线程。；组合使用：startTransition 提交更新，useDeferredValue 订阅输入中的延迟版本，自动批处理确保关联 state 合并。。

[停顿 5000ms]

## 卡片 11

- 标题：React Diff 算法：Reconciliation 原理
- 模块：react / 类型：记忆

问题 11。React Diff 算法：Reconciliation 原理。

[停顿 5000ms]

答案 11。最小成本更新；React 将一颗 Fiber 树表示为当前 UI，每次 setState 会生成一棵新 Fiber 树，diff 算法比较旧树与新树并试图只更新有差异的节点。；Diff 主要遵循两个原则：不同类型直接替换；相同类型则复用 DOM，只更新属性。；key 与列表优化；在子节点列表上需要提供 stable key，React 会逐个比较子 Fiber 的 key，相同 key 的节点才会复用，否则会删除旧节点并插入新节点。；key 的稳定性决定了复用率：没有 key 或使用索引会导致更多的 DOM 删除/创建，影响表现。；其他启发式；React 只比较同一层级的节点，不会跨层；这使得嵌套深度增加时性能仍然受控。。

[停顿 5000ms]

## 卡片 12

- 标题：React Fiber 的核心架构和调度流程
- 模块：react / 类型：记忆

问题 12。React Fiber 的核心架构和调度流程。

[停顿 5000ms]

答案 12。Fiber 是挂在组件树上的节点；每个 Fiber 代表一个 React 元素：存储 type/tag/props/stateNode/return/sibling/child，构成双向链表。；React 为了避免一次性全量渲染，把旧 Fiber 树和新 Fiber 树同时维护，新的树在 workInProgress 上操作，然后在 commit 阶段切换。；优先级与异步调度；React 将更新分为 lanes，调度器根据优先级（同步更新、动画、离屏更新等）选择是否中断当前工作流，能在一帧内保留高优先任务。；Fiber 还维护 effect list：在 render 阶段收集 side effect（Placement/Update/Deletion），commit 阶段才执行 DOM 操作和生命周期。；入口流程。

[停顿 5000ms]

## 卡片 13

- 标题：React Server Components 解决了哪些痛点？
- 模块：react / 类型：记忆

问题 13。React Server Components 解决了哪些痛点？。

[停顿 5000ms]

答案 13。React Server Components（RSC）允许组件在服务器执行，并将渲染结果以可序列化的数据发送给客户端，适合数据密集型或渲染成本高的片段。；优势：；避免把数据库/API 密钥打包到浏览器，安全性更高。；减少客户端 bundle 大小（因为服务器组件不需要打包）。；由服务器直接请求数据，再通过 Streaming 渲染，整页可以分块加载，提升 TTFB。；使用场景：复杂表格、内容管理、需要访问数据库但不需要交互的 UI。配合 Client Component 处理交互与状态。。

[停顿 5000ms]

## 卡片 14

- 标题：setState 的执行模型与同步/异步行为
- 模块：react / 类型：记忆

问题 14。setState 的执行模型与同步/异步行为。

[停顿 5000ms]

答案 14。React 如何处理 setState；setState 不直接修改实例，而是把更新对象推入 UpdateQueue（链表），每次 dispatch 会合并当前 state 与 pendingUpdates，再在下一轮 render 重新计算。；类组件里调用 setState 多次，会在 batch 更新中合并；hooks 的 setState 也是 enqueue update，但用的是 HookQueue 与 dispatchAction。；同步/异步的原则；在 React 16 以前，setState 仅在事件处理、生命周期等同步环境下批量执行；在 React 18 后，调度器会把所有更新归为 lanes，非阻塞更新可能被延迟到未来帧。。

[停顿 5000ms]

## 卡片 15

- 标题：Suspense 解决什么问题？有什么边界？
- 模块：react / 类型：记忆

问题 15。Suspense 解决什么问题？有什么边界？。

[停顿 5000ms]

答案 15。Suspense 主要处理异步加载的组件/数据，使 UI 只在数据准备好时才 render，并能统一显示 loading fallback。；关键点：；React 在 render 阶段遇到 Suspense 包裹的组件发生未完成的 Promise，会向上冒泡到最近的 Suspense，显示 fallback。；Suspense 本身不能包裹普通逻辑，只能包裹支持 Suspense 的资源（如 React.lazy、use、startTransition+SuspenseList）。；一个 Suspense 只能处理“挂起”状态，错误需另加 ErrorBoundary。如果 Promise 再次 reject，Suspense 不会捕获。。

[停顿 5000ms]

## 卡片 16

- 标题：useEffect 和 useLayoutEffect 有什么区别？
- 模块：react / 类型：记忆

问题 16。useEffect 和 useLayoutEffect 有什么区别？。

[停顿 5000ms]

答案 16。useEffect 与 useLayoutEffect 都在函数组件渲染后执行，但时机不同。；useLayoutEffect 在 DOM 变化后、浏览器绘制前运行，适合测量 DOM、同步触发布局或修改 DOM 结构。；useEffect 发生在浏览器绘制后，为副作用提供延迟运行的策略，可以避免阻塞渲染。；差异总结：；如果 useEffect 里的代码会影响布局（比如读写 DOM 尺寸），应使用 useLayoutEffect。；如果效果只依赖数据不是布局，就用 useEffect，更友好地释放渲染线程。；服务器渲染环境会用 useEffect（浏览器特有），useLayoutEffect 会降级为 useEffect。。

[停顿 5000ms]

## 卡片 17

- 标题：Vue vs React: 数据、渲染、生态的核心差别
- 模块：react / 类型：记忆

问题 17。Vue vs React: 数据、渲染、生态的核心差别。

[停顿 5000ms]

答案 17。响应式模型与状态管理；Vue 的响应式依赖对 Proxy（2.x 是 Object.defineProperty）对数据变动自动触发渲染，模板内的 {{ }}、指令无须手写监听。；React 借助 useState/setState 保持不变性：数据更新总是返回新引用，React 才会重新调度渲染，组件本身需要在 JSX 中显式读取状态。；Vue 默认有模板指令、watch、computed 等，让纯声明式表达更长；React 更倾向 hooks + 函数式组合，需要手动管理副作用。；渲染方式；Vue 通过模板编译出渲染函数，在运行时生成虚拟 DOM，然后 diff 最小变更；它的编译期优化（static tree hoisting）可减少运行时工作。。

[停顿 5000ms]

## 卡片 18

- 标题：简单介绍一下redux
- 模块：react / 类型：记忆

问题 18。简单介绍一下redux。

[停顿 5000ms]

答案 18。flux思想；MVVM的问题在与很多框架允许view直接修改model；flux希望数据与逻辑永远单项流动：view→action→dispatcher→store→view；什么是redux；遵循flux思想的，状态只读、单一数据源、状态修改通过纯函数（reducer）的状态管理库。。

[停顿 5000ms]

## 卡片 19

- 标题：简述对MVVM的理解
- 模块：react / 类型：记忆

问题 19。简述对MVVM的理解。

[停顿 5000ms]

答案 19。MVVM是model-view-viewmodel的缩写；动机：页面越来越复杂，需要在前端操作HTML。直接操作dom太笨太慢。因此借鉴MVC，人们想到可以直接操作model（一般都是JS对象）从而引起view的变化。；核心机制：数据绑定（主动告知setState / 或者被动感知 Object.defineProperty() & proxy）。

[停顿 5000ms]

## 卡片 20

- 标题：简述immutable是什么
- 模块：react / 类型：记忆

问题 20。简述immutable是什么。

[停顿 5000ms]

答案 20。使用特殊的对象，任何修改和操作都会返回一个新的immutable对象，但会尽可能共享内存。；在react或者redux中使用可以提升性能（比如减少不必要的更新，提升diff的性能等）。

[停顿 5000ms]

## 卡片 21

- 标题：什么是forwardRef
- 模块：react / 类型：记忆

问题 21。什么是forwardRef。

[停顿 5000ms]

答案 21。什么是？；函数组件没有ref，但是可以把组件内部的ref转发出去；怎么用。

[停顿 5000ms]

## 卡片 22

- 标题：什么是portals?
- 模块：react / 类型：记忆

问题 22。什么是portals?。

[停顿 5000ms]

答案 22。什么是？；可以将某些内容挂到任意的dom中。；用法。

[停顿 5000ms]

## 卡片 23

- 标题：什么是Ref，如何获取？ / 如何获取
- 模块：react / 类型：记忆

问题 23。什么是Ref，如何获取？ / 如何获取。

[停顿 5000ms]

答案 23。createRef；useRef；回调版本。

[停顿 5000ms]

## 卡片 24

- 标题：什么是Ref，如何获取？ / 什么是Ref
- 模块：react / 类型：记忆

问题 24。什么是Ref，如何获取？ / 什么是Ref。

[停顿 5000ms]

答案 24。是一个特殊的prop，可以传入到任意的元素；指向组件的实例(如果是原生DOM节点就返回DOM)。

[停顿 5000ms]

## 卡片 25

- 标题：为什么 Context 容易引发无效渲染？怎么优化？
- 模块：react / 类型：记忆

问题 25。为什么 Context 容易引发无效渲染？怎么优化？。

[停顿 5000ms]

答案 25。Context 通过 Provider 重新渲染所有消费组件，每次 value 变化都会触发全量刷新。；优化方法：；让 value 保持引用稳定（useMemo + value 对象分离）避免每次都触发更新。；拆分 Context：不要把 unrelated state 全捆绑在一个 Context，拆成多个更细粒度的 Provider。；使用 useContextSelector 或者自定义 useContext 记录 selector，只有选择的字段变化才刷新。；在消费组件用 React.memo 包裹，并只通过 props/selector 触发更新。。

[停顿 5000ms]

## 卡片 26

- 标题：为什么有些 SSR/SSG 页面看起来已经出来了，但暂时点不动
- 模块：react / 类型：记忆

问题 26。为什么有些 SSR/SSG 页面看起来已经出来了，但暂时点不动。

[停顿 5000ms]

答案 26。为什么页面看起来已经出来了，但暂时点不动；这通常不是“页面没渲染”，而是页面已经有 HTML，但客户端 JS 还没完成接管。；常见原因；JS bundle 太大，下载和解析太慢。；主线程有长任务，浏览器没空完成 hydration 和事件绑定。；某个 hydration 阶段报错，导致交互逻辑没有正确挂上去。；页面把大量非关键组件也放到首屏一起 hydrate。；怎么优化。

[停顿 5000ms]

## 卡片 27

- 标题：Hydration mismatch 产生原因与排查方法？
- 模块：react / 类型：记忆

问题 27。Hydration mismatch 产生原因与排查方法？。

[停顿 5000ms]

答案 27。原因*：服务器渲染的 HTML 与浏览器近一步 React 重新渲染时的组件树不一致（例如包含随机值、时间、非确定性内容）。；排查思路*：；找到控制台报错的具体组件，查看其 props/state 是否包含 Math.random()、new Date() 等只能在客户端计算的值。；在组件里用 useEffect(() => {/ client-only logic /}, []) 把客户端专属逻辑延后执行，不让 render 阶段输出差异。；检查是否使用了 process.browser 控制文件，但在服务器伤害变量不同。尽量在 render 前统一处理 typeof window。；如果用了 Suspense / lazy，确保服务端也能加载相同组件版本。。

[停顿 5000ms]

## 卡片 28

- 标题：React 16.8+ 引入的新生命周期及其用途
- 模块：react / 类型：记忆

问题 28。React 16.8+ 引入的新生命周期及其用途。

[停顿 5000ms]

答案 28。不安全生命周期的替代；componentWillReceiveProps、componentWillMount、componentWillUpdate 被标记为 UNSAFE，React 推荐把逻辑迁移到 getDerivedStateFromProps 或者副作用之外。；getDerivedStateFromProps(nextProps, prevState) 是一个静态方法：它只能基于 nextProps 计算并返回一个新的 state，不允许访问 this。；Snapshot 与渲染前阶段。

[停顿 5000ms]

## 卡片 29

- 标题：react router的模式与原理
- 模块：react / 类型：记忆

问题 29。react router的模式与原理。

[停顿 5000ms]

答案 29。模式；hash：使用#分隔；browserhistory:允许通过浏览器的历史记录前进后退；原理；监听；hash：当hash改变会触发haschange事件；router：通过一系列事件监听器监听pushState、popState与go,back,forward操作；渲染控制。

[停顿 5000ms]

## 卡片 30

- 标题：React的理念
- 模块：react / 类型：记忆

问题 30。React的理念。

[停顿 5000ms]

答案 30。专注view层；限制少，灵活：minimal api；virtural dom；函数式编程。

[停顿 5000ms]

## 卡片 31

- 标题：React有哪些性能优化的手段
- 模块：react / 类型：记忆

问题 31。React有哪些性能优化的手段。

[停顿 5000ms]

答案 31。减少组件的re-render；PureComponent；React.memo；缩短组件render的时间；useMemo/useCallback；map添加key；调整reconciler任务顺序；在v18中，使用useDeferredValue/ useTransition来延后某些次要更新。

[停顿 5000ms]

## 卡片 32

- 标题：SSR 页面为什么也可能白屏
- 模块：react / 类型：记忆

问题 32。SSR 页面为什么也可能白屏。

[停顿 5000ms]

答案 32。SSR 只是把“首屏内容更早产出”这件事提前到服务端，并不等于完全不会白屏。；常见原因；服务端渲染本身慢，HTML 很晚才返回。；服务端返回了 HTML，但内容只有空壳，没有实际首屏数据。；客户端 hydration 脚本加载失败或执行报错，页面在接管时崩掉。；关键 CSS、字体、同步脚本阻塞渲染，用户还是先看到一片白。；服务端和客户端渲染结果不一致，触发 hydration mismatch，导致重新渲染或报错。；正确理解。

[停顿 5000ms]

## 卡片 33

- 标题：Streaming SSR 配合 Suspense 的价值是什么
- 模块：react / 类型：记忆

问题 33。Streaming SSR 配合 Suspense 的价值是什么。

[停顿 5000ms]

答案 33。传统 SSR 往往要等“整棵树的数据都准备好”后，才能一次性把完整 HTML 返回给浏览器。；Streaming SSR 的思路是：能先返回的壳先返回，慢的区域先用 fallback 占位，后续再逐块补上。；价值；更早返回首屏 shell，缩短用户看到内容的时间。；慢接口不会卡死整个页面，只影响对应的 Suspense 边界。；更容易把“立即可见的部分”和“稍后补齐的部分”拆开。；它最适合的场景；首页、详情页、内容页这类首屏结构明确、但部分数据慢的页面。。

[停顿 5000ms]

## 卡片 34

- 标题：如何优化redux的性能
- 模块：react / 类型：记忆

问题 34。如何优化redux的性能。

[停顿 5000ms]

答案 34。reselect：缓存store数据计算；immutable：提升diff的性能。

[停顿 5000ms]

## 卡片 35

- 标题：dispatch的本质
- 模块：react / 类型：记忆

问题 35。dispatch的本质。

[停顿 5000ms]

答案 35。本质上就是调用reducer函数，然后通知listener。

[停顿 5000ms]

## 卡片 36

- 标题：hoc的两种实现方法 / 反向继承：继承子组件
- 模块：react / 类型：记忆

问题 36。hoc的两种实现方法 / 反向继承：继承子组件。

[停顿 5000ms]

答案 36。基本使用；执行生命周期；hoc → 子组件；作用；渲染劫持（感觉属性代理也是可以的）。

[停顿 5000ms]

## 卡片 37

- 标题：hoc的两种实现方法 / 属性代理：直接调用子组件
- 模块：react / 类型：记忆

问题 37。hoc的两种实现方法 / 属性代理：直接调用子组件。

[停顿 5000ms]

答案 37。基本使用；执行生命周期；先执行被包裹的组件，再执行外面的hoc；作用；增加和修改props；将state提取到外层；container类型的hoc。
