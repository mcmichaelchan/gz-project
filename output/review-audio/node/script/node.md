# Node 复习音频脚本

- 主题 ID：`node`
- 卡片数：54
- 播放结构：问题 -> 等待 5 秒 -> 答案/思路 -> 等待 5 秒

## 卡片 1

- 标题：什么是process.nextTick()；与setTimeout(0)的区别
- 模块：node / 类型：记忆

问题 1。什么是process.nextTick()；与setTimeout(0)的区别。

[停顿 5000ms]

答案 1。process.nextTick():不在event loop的任何阶段执行，而是在各个阶段切换的中间执行；process.nextTick()是node早期版本无setImmediate时的产物，node作者推荐我们尽量使用setImmediate。；process.nextTick与setTimeout递归调用区别【*参考】；nextTick: 是微任务，位于当前宏任务执行栈的尾部，是一次性执行完，相当于 while(true){}，主线程陷入了死循环，阻断IO操作；setTimeout：为宏任务，不会阻塞。

[停顿 5000ms]

## 卡片 2

- 标题：Node的异步I/O原理 / 操作系统I/O模型演进 / 多路复用（multiplexing）
- 模块：node / 类型：记忆

问题 2。Node的异步I/O原理 / 操作系统I/O模型演进 / 多路复用（multiplexing）。

[停顿 5000ms]

答案 2。多路复用（multiplexing）: 多路指多个 Socket 链接，复用指操作系统进行运算调度的最小单位线程。整体意思也就是多个网络 I/O 复用一个或少量的线程来处理 Socket。；图片资源需从 Notion 本地导出补回；轮询：会不断的轮询所负责的所有socket，当某个socket有数据到达了，就通知用户进程；select：相当于在数据库中查找一条记录没有建立索引，对所有的 socket 进行全部遍历；小明电话相约妹子在校门口，委托门卫select大爷帮忙，select大爷很敬业每出去一个人都会进行询问，但是select大爷有个限制最多只能询问1024个。；poll：基于链表来实现。

[停顿 5000ms]

## 卡片 3

- 标题：Node的异步I/O原理 / 操作系统I/O模型演进 / 同步非阻塞
- 模块：node / 类型：记忆

问题 3。Node的异步I/O原理 / 操作系统I/O模型演进 / 同步非阻塞。

[停顿 5000ms]

答案 3。同步非阻塞：相比于同步阻塞 I/O 模式，同步非阻塞 I/O 在每次调用之后，如果数据没有就绪就会立即返回，之后重复调用来检查 I/O 操作是否就绪，这对 CPU 资源是一个极其浪费的操作；小明电话相约妹子在校门口，妹子还没准备好（出门前化妆几小时。。。），这时候的小明很执着，每隔一会儿给妹子发个信息直到妹子准备好了。；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 4

- 标题：Node的异步I/O原理 / 操作系统I/O模型演进 / 同步阻塞
- 模块：node / 类型：记忆

问题 4。Node的异步I/O原理 / 操作系统I/O模型演进 / 同步阻塞。

[停顿 5000ms]

答案 4。小明电话相约妹子在校门口，然后小明很专一、不见到妹子不回家，期间没有做任何事情，一直在等待！；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 5

- 标题：Node的异步I/O原理 / 操作系统I/O模型演进 / 异步IO模型：通过signal通知应用程序就绪，几乎不用
- 模块：node / 类型：记忆

问题 5。Node的异步I/O原理 / 操作系统I/O模型演进 / 异步IO模型：通过signal通知应用程序就绪，几乎不用。

[停顿 5000ms]

答案 5。小明告诉妹子我们在校园门口相约，之后小明没有在那干等了，而是先回宿舍休息会或者和朋友在打会球等等，妹子到校门口之后电话通知小明，我已经来啦。；图片资源需从 Notion 本地导出补回；信号驱动IO(AIO)：仅在unix上支持，不常用；小明电话相约妹子在校门口，此时妹子回复说我还没准备好（出门前化妆几小时。。。），这个时候小明也没去，而是先去干其它事情了，等妹子准备好之后电话通知小明，我已经准备好了，小明这个时候才去校门口等着和妹子的约会。。

[停顿 5000ms]

## 卡片 6

- 标题：Node多进程的两种模式
- 模块：node / 类型：记忆

问题 6。Node多进程的两种模式。

[停顿 5000ms]

答案 6。child_process；cluster模块；是child_process的封装版本，该模块提供了更完善的API，除了能够实现多进程充分利用CPU资源以外，还能够帮助我们更好地进行进程管理和处理进程的健壮性问题；特点；可以一份代码跑main与child。

[停顿 5000ms]

## 卡片 7

- 标题：Node多进程是如何通信的？
- 模块：node / 类型：记忆

问题 7。Node多进程是如何通信的？。

[停顿 5000ms]

答案 7。IPC：master可以和worker直接通信，worker间通过master作为桥梁通信；实现 IPC 的方式有多种：管道、消息队列、信号量、Domain Socket，Node.js 通过 pipe 来实现。；在没有建立IPC前，可以通过创建子进程时候指定env来传输信息。

[停顿 5000ms]

## 卡片 8

- 标题：node事件循环的各个阶段
- 模块：node / 类型：记忆

问题 8。node事件循环的各个阶段。

[停顿 5000ms]

答案 8。图片资源需从 Notion 本地导出补回；各个阶段[参考]；timers阶段：这个阶段执行setTimeout(callback) and setInterval(callback)预定的callback;；I/O callback：会执行上次事件轮询中未执行的 I/O 回调；idle/prepare: 内部；poll：这一阶段被称为轮询阶段，它主要会检测新的 I/O 相关的回调（poll queue），然后执行回调；如果没有timer；如果poll queue不为空，event loop将同步的执行queue里的callback,直至queue为空。

[停顿 5000ms]

## 卡片 9

- 标题：NodeJS是单线程吗？
- 模块：node / 类型：记忆

问题 9。NodeJS是单线程吗？。

[停顿 5000ms]

答案 9。Javascript 是单线程，但是做为宿主环境的 Node.js 并非是单线程的*。

[停顿 5000ms]

## 卡片 10

- 标题：并行和并发的区别
- 模块：node / 类型：记忆

问题 10。并行和并发的区别。

[停顿 5000ms]

答案 10。并发：多个队列对应一个咖啡机（node的事件循环）；并行：多个队列对应多个咖啡机（在node中需要通过cluster实现）；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 11

- 标题：简单说一下koa与express的区别 / koa与express对比 / 响应机制
- 模块：node / 类型：记忆

问题 11。简单说一下koa与express的区别 / koa与express对比 / 响应机制。

[停顿 5000ms]

答案 11。koa: 在 Koa 中数据的响应是通过 ctx.body 进行设置，在所有的中间件结束之后做了响应；express: 直接 res.send() 之后就立即响应了。

[停顿 5000ms]

## 卡片 12

- 标题：简单说一下koa与express的区别 / koa与express对比 / 中间件执行机制 / express
- 模块：node / 类型：记忆

问题 12。简单说一下koa与express的区别 / koa与express对比 / 中间件执行机制 / express。

[停顿 5000ms]

答案 12。express：基于 Callback 回调函数同步的，它不会去等待异步（Promise）完成。

[停顿 5000ms]

## 卡片 13

- 标题：简单说一下koa与express的区别 / koa与express对比 / 中间件执行机制 / koa
- 模块：node / 类型：记忆

问题 13。简单说一下koa与express的区别 / koa与express对比 / 中间件执行机制 / koa。

[停顿 5000ms]

答案 13。koa：洋葱模型，通过koa-compose来实现[redux-compose][参考链接]。

[停顿 5000ms]

## 卡片 14

- 标题：简单说一下koa与express的区别 / koa与express对比 / handler处理方法
- 模块：node / 类型：记忆

问题 14。简单说一下koa与express的区别 / koa与express对比 / handler处理方法。

[停顿 5000ms]

答案 14。express: 使用回调函数，在同一个线程上完成所有的 HTTP 请求 。容易产生回调地狱。但是可以随时返回response。；koa1：利用 generator 函数生成器 + co 来实现的 “协程响应”；koa2: 使用 ES7 的 Async/Await 替换了原来的 Generator + co 的模式，也无需引入第三方库，底层原生支持，Async/Await 现在也称为 JS 异步的终极解决方案。除非抛出错误，否则无法提前返回response。。

[停顿 5000ms]

## 卡片 15

- 标题：简述pipe的原理
- 模块：node / 类型：记忆

问题 15。简述pipe的原理。

[停顿 5000ms]

答案 15。实现原理 [参考2]；主动监听源可读流的data事件，在该事件的监听函数中，向目标可写流写入数据。；若目标可写流表示该写入操作需要进行缓冲，则立刻将源可读流切换至暂停模式。；监听目标可写流的drain事件，当目标可写流里所有需要缓冲的写入操作都完毕后，将流重新切换回流动模式。；监听源可读流的end事件，相应地结束目标可写流。。

[停顿 5000ms]

## 卡片 16

- 标题：进程守护 / [进程守护](https://www.nodejs.red/#/nodejs/process-threads?id=%e5%ae%88%e6%8a%a4%e8%bf%9b%e7%a8%8b) / 基础：使用detached模式退出父进程
- 模块：node / 类型：记忆

问题 16。进程守护 / 进程守护 / 基础：使用detached模式退出父进程。

[停顿 5000ms]

答案 16。调用child_process.spawn创建子进程；创建的时候，设置detatched为true（底层调用setsid创建新会话）；改变子进程工作目录（如：“/” 或 “/usr/ 等）；父进程终止；外部链接。

[停顿 5000ms]

## 卡片 17

- 标题：进程守护 / [进程守护](https://www.nodejs.red/#/nodejs/process-threads?id=%e5%ae%88%e6%8a%a4%e8%bf%9b%e7%a8%8b) / 进阶
- 模块：node / 类型：记忆

问题 17。进程守护 / 进程守护 / 进阶。

[停顿 5000ms]

答案 17。未捕获异常：当Woker遇到未捕获异常的时候，要让他优雅推出；关闭异常 Worker 进程所有的 TCP Server（将已有的连接快速断开，且不再接收新的连接），断开和 Master 的 IPC 通道，不再接受新的用户请求。；Master 立刻 fork 一个新的 Worker 进程，保证在线的『工人』总数不变。；异常 Worker 等待一段时间，处理完已经接受的请求后退出。；图片资源需从 Notion 本地导出补回；OOM、系统异常：使用graceful让当前进程直接退出。

[停顿 5000ms]

## 卡片 18

- 标题：请分析一下nodejs的setTimeOut为何不准时？
- 模块：node / 类型：记忆

问题 18。请分析一下nodejs的setTimeOut为何不准时？。

[停顿 5000ms]

答案 18。需要回答node的事件循环机制。。

[停顿 5000ms]

## 卡片 19

- 标题：如何在node中正确处理错误
- 模块：node / 类型：记忆

问题 19。如何在node中正确处理错误。

[停顿 5000ms]

答案 19。错误处理方式；传统的callback(err, data): 不是特别推荐；try/catch；事件捕获：如uncaughtException和 unhandledRejection等等。

[停顿 5000ms]

## 卡片 20

- 标题：什么是Stream
- 模块：node / 类型：记忆

问题 20。什么是Stream。

[停顿 5000ms]

答案 20。对输入输出设备的抽象，这里的设备可以是文件、网络、内存等。有方向性。。

[停顿 5000ms]

## 卡片 21

- 标题：什么是worker thread? 场景是什么？
- 模块：node / 类型：记忆

问题 21。什么是worker thread? 场景是什么？。

[停顿 5000ms]

答案 21。一个进程，多个线程。目的是在独立的线程中运行复杂的函数。；Worker threads are a way for a single nodejs process to offload long-running functions to a separate thread, to avoid blocking its own main loop. [source]。

[停顿 5000ms]

## 卡片 22

- 标题：事件循环与同步代码的关系
- 模块：node / 类型：记忆

问题 22。事件循环与同步代码的关系。

[停顿 5000ms]

答案 22。和同步代码的关系；在当前调用栈清空之后会立即清空所有 nextTick ，之后才会进入所谓的事件循环 EventLoop 中；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 23

- 标题：说说Buffer的内存机制与分配原理
- 模块：node / 类型：记忆

问题 23。说说Buffer的内存机制与分配原理。

[停顿 5000ms]

答案 23。机制：一旦创建，大小无法调整；分配原理：预先申请，事后分配。；Node的C++层面会预先申请内存空间（堆外空间，非V8），然后JS动态分配；详细过程；细节[可以参考朴灵大佬的「深入浅出 Node.js」]；在初次加载时就会初始化 1 个 8KB 的内存空间，buffer.js 源码有体现；根据申请的内存大小分为 小 Buffer 对象 和 大 Buffer 对象；小 Buffer 情况，会继续判断这个 slab 空间是否足够。

[停顿 5000ms]

## 卡片 24

- 标题：说一下阻塞/异步等概念的区别
- 模块：node / 类型：记忆

问题 24。说一下阻塞/异步等概念的区别。

[停顿 5000ms]

答案 24。阻塞与非阻塞 I/O：发生在等待资源阶段；同步与异步 I/O：发生在使用资源阶段。

[停顿 5000ms]

## 卡片 25

- 标题：说一下uncaughtexception和unhandledRejection
- 模块：node / 类型：记忆

问题 25。说一下uncaughtexception和unhandledRejection。

[停顿 5000ms]

答案 25。错误处理方式；传统的callback(err, data): 不是特别推荐；try/catch；事件捕获：如uncaughtException和 unhandledRejection等等。

[停顿 5000ms]

## 卡片 26

- 标题：Buffer是什么？有什么作用？
- 模块：node / 类型：记忆

问题 26。Buffer是什么？有什么作用？。

[停顿 5000ms]

答案 26。Buffer是NodeJS的一种数据类型：缓冲区；目的：nodejs很多场景需要处理大量的二进制数据，在引入 TypedArray 之前，JavaScript 语言没有用于读取或操作二进制数据流的机制（字符串不能满足）。；应用场景；I/O操作：Stream帮我们创建了缓冲区，用此方法可以安全地读取大文件（fs.readFile会直接加载到内存）；压缩zlib.js ：Node.js 的核心库之一，其利用了缓冲区（Buffer）的功能来操作二进制数据流，提供了压缩或解压功能；加解密crypto；crypto.createCipheriv 的第二个参数 key 为 String 或 Buffer 类型。

[停顿 5000ms]

## 卡片 27

- 标题：console.log是异步还是同步
- 模块：node / 类型：记忆

问题 27。console.log是异步还是同步。

[停顿 5000ms]

答案 27。分情况，取决于宿主环境。；文件(Files): Windows 和 POSIX 平台下都是同步；终端(TTYs): 在 Windows 平台下同步，在 POSIX 平台下异步；管道(Pipes): 在 Windows 平台下同步，在 POSIX 平台下异步。

[停顿 5000ms]

## 卡片 28

- 标题：dns解析的两种办法
- 模块：node / 类型：记忆

问题 28。dns解析的两种办法。

[停顿 5000ms]

答案 28。DNS；使用底层操作系统的解析：如果本地 hosts 文件被修改过了，dns.lookup() 会拿本地 hosts 文件的域名映射；使用指定DNS服务器进行解析：每次都会使用在线DNS解析，本地改host没有效果。

[停顿 5000ms]

## 卡片 29

- 标题：eventemitter是否同步？
- 模块：node / 类型：记忆

问题 29。eventemitter是否同步？。

[停顿 5000ms]

答案 29。EventEmitter 会按照监听器注册的顺序同步地调用所有监听器。。

[停顿 5000ms]

## 卡片 30

- 标题：exports, require等是如何成为全局变量的？
- 模块：node / 类型：记忆

问题 30。exports, require等是如何成为全局变量的？。

[停顿 5000ms]

答案 30。通过在文件的首尾包装为一个函数然后注入。

[停顿 5000ms]

## 卡片 31

- 标题：JavaScript 的 Set 解决什么问题
- 模块：node / 类型：记忆

问题 31。JavaScript 的 Set 解决什么问题。

[停顿 5000ms]

答案 31。结构简介；Set 是 ECMAScript 6 引入的集合结构，保证元素唯一，使用严格相等 (===) 进行查重。；底层保留插入顺序，支持 for...of 迭代。；常用方法：add(value)、has(value)、delete(value)、clear() 和 size 属性。；典型用法；Set 适合去重数组、跟踪正在运行的任务（如 Set ）、或分析事件是否已经处理。；与 Array 的对比；Array 允许重复，常用 indexOf/includes 检查；Set 内部立即知道是否存在，是 O(1)。。

[停顿 5000ms]

## 卡片 32

- 标题：Node的错误类型 / 错误类型 / assertion errors: assert模块触发
- 模块：node / 类型：记忆

问题 32。Node的错误类型 / 错误类型 / assertion errors: assert模块触发。

[停顿 5000ms]

答案 32。assertion errors: assert模块触发。

[停顿 5000ms]

## 卡片 33

- 标题：Node的错误类型 / 错误类型 / JS errors
- 模块：node / 类型：记忆

问题 33。Node的错误类型 / 错误类型 / JS errors。

[停顿 5000ms]

答案 33。EvalError: 调用 eval() 出现错误时抛出该错误；SyntaxError: 代码不符合 JavaScript 语法规范时抛出该错误；RangeError: 数组越界时抛出该错误；ReferenceError: 引用未定义的变量时抛出该错误；TypeError: 参数类型错误时抛出该错误；URIError: 误用全局的 URI 处理函数时抛出该错误。

[停顿 5000ms]

## 卡片 34

- 标题：Node的错误类型 / 错误类型 / system errors：操作系统触发
- 模块：node / 类型：记忆

问题 34。Node的错误类型 / 错误类型 / system errors：操作系统触发。

[停顿 5000ms]

答案 34。system errors：操作系统触发。

[停顿 5000ms]

## 卡片 35

- 标题：Node的错误类型 / 错误类型 / user-specific errors
- 模块：node / 类型：记忆

问题 35。Node的错误类型 / 错误类型 / user-specific errors。

[停顿 5000ms]

答案 35。user-specific errors：用户主动throw error。

[停顿 5000ms]

## 卡片 36

- 标题：Node的多进程是如何解决端口问题的？ / 方式 / 解决多进程监听同一端口的问题：[通过句柄（sendHandler) ](https://nodejs.org/dist/latest-v16.x/docs/api/child_process.html#subprocesssendmessage-sendhandle-options-callback)传输server对象。[[参考]](https://www.nodejs.red/#/nodejs/process-threads?id=nodejs%e5%a4%9a%e8%bf%9b%e7%a8%8b%e6%9e%b6%e6%9e%84%e6%a8%a1%e5%9e%8b)
- 模块：node / 类型：记忆

问题 36。Node的多进程是如何解决端口问题的？ / 方式 / 解决多进程监听同一端口的问题：通过句柄（sendHandler) 传输server对象。[[参考]](https://www.nodejs.red/#/nodejs/process-threads?id=nodejs%e5%a4%9a%e8%bf%9b%e7%a8%8b%e6%9e%b6%e6%9e%84%e6%a8%a1%e5%9e%8b)。

[停顿 5000ms]

答案 36。这张卡内容较短，复习时可以重点回忆它的定义、适用场景和常见追问。

[停顿 5000ms]

## 卡片 37

- 标题：Node的多进程是如何解决端口问题的？ / 两种思路
- 模块：node / 类型：记忆

问题 37。Node的多进程是如何解决端口问题的？ / 两种思路。

[停顿 5000ms]

答案 37。多个端口，负载均衡；一个端口，Node采取了这种策略。

[停顿 5000ms]

## 卡片 38

- 标题：Node多进程的目的
- 模块：node / 类型：记忆

问题 38。Node多进程的目的。

[停顿 5000ms]

答案 38。提升CPU利用率：开启多进程不是为了解决高并发，主要是解决了单进程模式下 Node.js CPU 利用率不足的情况，充分利用多核 CPU 的性能。；提升稳定性：防止任意错误而导致整个服务不可用。。

[停顿 5000ms]

## 卡片 39

- 标题：NodeJS的优缺点
- 模块：node / 类型：记忆

问题 39。NodeJS的优缺点。

[停顿 5000ms]

答案 39。优点；JS运行环境，前端同学也可以开发后端程序；事件驱动：通过单线程维护事件队列，没有多线程的资源占用和上下文切换，充分利用系统资源。；非阻塞IO：能处理高并发；生态丰富；缺点；因为JS是单进程且单线程，不适合处理CPU密集型的任务（但可以通过cluster等扩展为多个worker)；不适合大内存的应用：V8内存管理机制限制（64位位1.4G，如果人为增大会导致垃圾回收效率低下）。

[停顿 5000ms]

## 卡片 40

- 标题：setTimeout和setImmediate哪个先执行？
- 模块：node / 类型：记忆

问题 40。setTimeout和setImmediate哪个先执行？。

[停顿 5000ms]

答案 40。答案：不一定。因为setTimeout有一个最小时间1ms，如果CPU执行过于快，在小于1ms就跳过了timmer阶段的话，就会先执行setImmediate。

[停顿 5000ms]

## 卡片 41

- 标题：不同平台如何识别换行符
- 模块：node / 类型：记忆

问题 41。不同平台如何识别换行符。

[停顿 5000ms]

答案 41。各系统默认规则；Windows 习惯用 CRLF（\r\n），在磁盘文件和很多编辑器里可见。；Linux/Unix/macOS（modern）只写 LF（\n），也符合 POSIX 的 newline。；历史 macOS 早期版本使用 CR（\r）作为唯一的换行字符。；Node 处理方式；os.EOL 反映当前运行系统的换行约定，便于写入本地文件。；读取跨平台文件时先 replace(/\r\n/g, "\n")，再做逻辑判断，避免 CR 残留。；fs.readFile + String.normalize() 或 trimEnd() 可在网络数据流中去除混合格式。。

[停顿 5000ms]

## 卡片 42

- 标题：操作系统I/O模型的演进 / 操作系统I/O模型演进 / 多路复用（multiplexing）
- 模块：node / 类型：记忆

问题 42。操作系统I/O模型的演进 / 操作系统I/O模型演进 / 多路复用（multiplexing）。

[停顿 5000ms]

答案 42。多路复用（multiplexing）: 多路指多个 Socket 链接，复用指操作系统进行运算调度的最小单位线程。整体意思也就是多个网络 I/O 复用一个或少量的线程来处理 Socket。；图片资源需从 Notion 本地导出补回；轮询：会不断的轮询所负责的所有socket，当某个socket有数据到达了，就通知用户进程；select：相当于在数据库中查找一条记录没有建立索引，对所有的 socket 进行全部遍历；小明电话相约妹子在校门口，委托门卫select大爷帮忙，select大爷很敬业每出去一个人都会进行询问，但是select大爷有个限制最多只能询问1024个。；poll：基于链表来实现。

[停顿 5000ms]

## 卡片 43

- 标题：操作系统I/O模型的演进 / 操作系统I/O模型演进 / 同步非阻塞
- 模块：node / 类型：记忆

问题 43。操作系统I/O模型的演进 / 操作系统I/O模型演进 / 同步非阻塞。

[停顿 5000ms]

答案 43。同步非阻塞：相比于同步阻塞 I/O 模式，同步非阻塞 I/O 在每次调用之后，如果数据没有就绪就会立即返回，之后重复调用来检查 I/O 操作是否就绪，这对 CPU 资源是一个极其浪费的操作；小明电话相约妹子在校门口，妹子还没准备好（出门前化妆几小时。。。），这时候的小明很执着，每隔一会儿给妹子发个信息直到妹子准备好了。；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 44

- 标题：操作系统I/O模型的演进 / 操作系统I/O模型演进 / 同步阻塞
- 模块：node / 类型：记忆

问题 44。操作系统I/O模型的演进 / 操作系统I/O模型演进 / 同步阻塞。

[停顿 5000ms]

答案 44。小明电话相约妹子在校门口，然后小明很专一、不见到妹子不回家，期间没有做任何事情，一直在等待！；图片资源需从 Notion 本地导出补回。

[停顿 5000ms]

## 卡片 45

- 标题：操作系统I/O模型的演进 / 操作系统I/O模型演进 / 异步IO模型：通过signal通知应用程序就绪，几乎不用
- 模块：node / 类型：记忆

问题 45。操作系统I/O模型的演进 / 操作系统I/O模型演进 / 异步IO模型：通过signal通知应用程序就绪，几乎不用。

[停顿 5000ms]

答案 45。小明告诉妹子我们在校园门口相约，之后小明没有在那干等了，而是先回宿舍休息会或者和朋友在打会球等等，妹子到校门口之后电话通知小明，我已经来啦。；图片资源需从 Notion 本地导出补回；信号驱动IO(AIO)：仅在unix上支持，不常用；小明电话相约妹子在校门口，此时妹子回复说我还没准备好（出门前化妆几小时。。。），这个时候小明也没去，而是先去干其它事情了，等妹子准备好之后电话通知小明，我已经准备好了，小明这个时候才去校门口等着和妹子的约会。。

[停顿 5000ms]

## 卡片 46

- 标题：什么是孤儿进程
- 模块：node / 类型：记忆

问题 46。什么是孤儿进程。

[停顿 5000ms]

答案 46。父进程死亡，子进程还处于可运行状态时，会被init进程（对应的进程 ppid 为 1）收养，成为孤儿进城。

[停顿 5000ms]

## 卡片 47

- 标题：什么是僵尸进程，如何清理？
- 模块：node / 类型：记忆

问题 47。什么是僵尸进程，如何清理？。

[停顿 5000ms]

答案 47。什么是：子进程死亡，父进程没有处理妥善，会让子进程有一个PCB（进程的 PID、退出状态、运行时间等）残留在进程表，直到父进程调用 wait/waitpid 来获取子进程的状态信息时，这些资源才会释放。；如何清理：把父进程杀掉，这些僵尸进程会变成孤儿进程，init进程会调用wait/waitpid把这些进程清理干净。。

[停顿 5000ms]

## 卡片 48

- 标题：什么是ECONNRESET
- 模块：node / 类型：记忆

问题 48。什么是ECONNRESET。

[停顿 5000ms]

答案 48。ECONNRESET：服务端先于客户端关闭TCP；在长连接的前提下，服务端先于客户端关闭了 TCP，而客户端此时还未同步状态，所以存在一个错误的暂态；解决办法：把客户端的 keep-alive超时时间设置得短一些 < 短于服务端的超时时间；。

[停顿 5000ms]

## 卡片 49

- 标题：什么是socket hang up
- 模块：node / 类型：记忆

问题 49。什么是socket hang up。

[停顿 5000ms]

答案 49。socket hang up：客户端先于服务端关闭TCP；在 Node.js 中当你要 response 一个请求的时候, 发现该这个 socket 已经被 "挂断", 就会就会报 socket hang up 错误。典型的场景是用户使用浏览器, 请求的时间有点长, 然后用户简单的按了一下 F5 刷新页面。这个操作会让浏览器取消之前的请求, 然后导致服务端 throw 了一个 socket hang up。。

[停顿 5000ms]

## 卡片 50

- 标题：什么是TTY?
- 模块：node / 类型：记忆

问题 50。什么是TTY?。

[停顿 5000ms]

答案 50。tty：teletype，即打字机。在unix中，/dev/tty*是指任何表现像打字机的设备。；没有依赖TTY的进程，即守护进程；判断是否是TTY环境：process.stdout.isTTY。

[停顿 5000ms]

## 卡片 51

- 标题：说一下Stream的四种类型
- 模块：node / 类型：记忆

问题 51。说一下Stream的四种类型。

[停顿 5000ms]

答案 51。writable: 可以调用write方法直到缓存到达highWaterMark，此时只能等到drain事件触发才能继续写入；readable： 调用push方法向缓存推入数据到达highWaterMark, 调用read方法可以读取数据数；duplex: 可读可写；transform。

[停顿 5000ms]

## 卡片 52

- 标题：在koa与express中如何返回二进制文件？
- 模块：node / 类型：记忆

问题 52。在koa与express中如何返回二进制文件？。

[停顿 5000ms]

答案 52。在后端框架中使用stream返回文件。

[停顿 5000ms]

## 卡片 53

- 标题：rpc的三种方法
- 模块：node / 类型：记忆

问题 53。rpc的三种方法。

[停顿 5000ms]

答案 53。rpc；thrift：facebook开发；http：gRPC。使用与调试方便一些，但是性能会差一些。；MQ：还可以用于限流。

[停顿 5000ms]

## 卡片 54

- 标题：StringDecoder和buf.toString()的区别
- 模块：node / 类型：记忆

问题 54。StringDecoder和buf.toString()的区别。

[停顿 5000ms]

答案 54。StringDecoder: 是一个用于将 Buffer 拿来 decode 到 string 的模块；和toString()最大的区别是，不会出现乱码，只有在凑齐字符后才会输出。
