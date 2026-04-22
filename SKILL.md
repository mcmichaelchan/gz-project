---
name: web-scraper
description: 从前端面试/算法题网站抓取题目和答案，按知识点分类整理成Markdown。当用户需要批量提取fe.ecool.fun、牛客网、LeetCode等网站的题目数据时使用。核心思路是优先发现API接口直接curl批量调用，比逐个点击页面快10倍以上。自动处理登录、分页、并发、分类。
---

# 网站题目抓取 Skill

基于实际验证的高效抓取方案，从前端面试/算法题网站批量提取题目和答案。

## 核心思路：优先API，避免UI

**不要**逐个点击页面抓取（慢、容易失败、消耗大量token）。

**要做的**：
1. 打开网站登录 → 让浏览器发起一次正常请求
2. 查看network捕获API接口
3. 直接curl批量调用API（比UI抓取快10倍以上）
4. 用Python多线程并发处理

## 完整工作流程

### Step 1: 用户登录网站

```bash
# 使用agent-browser打开网站（headed模式，用户可见）
agent-browser open "https://<目标网站>" --headed
```

让用户扫码/输入账号登录。**不要尝试自动化登录**，那是反爬红线。

### Step 2: 发现API接口

```bash
# 清空网络请求记录
agent-browser network requests --clear

# 重新加载页面触发请求
agent-browser reload

# 等待2秒后查看所有请求
sleep 2 && agent-browser network requests
```

**识别信号**（按优先级）：
- URL含 `/api/` 或 `/ajax/` → 最可能是数据接口
- 响应类型为 `Fetch` 或 `XHR` → SPA的数据请求
- URL含 `list`、`detail`、`topic` 等业务词 → 业务接口

### Step 3: 测试接口能否直接调用

```bash
# 获取当前cookie
COOKIE=$(agent-browser eval 'document.cookie')

# 测试列表接口（调大pageSize一次拿完所有数据）
curl -s "<列表API>?pageSize=1000" \
  -H "Cookie: $COOKIE" | python3 -m json.tool | head -50
```

**关键技巧**: 把pageSize调到最大（比如1000），可以一次拿到所有数据，避免分页处理。

### Step 4: 获取单个详情接口格式

```bash
# 打开任意一个详情页
agent-browser open "<详情页URL>"
sleep 2

# 查看详情页发起的请求
agent-browser network requests | grep -i detail
```

测试详情接口：
```bash
curl -s "<详情API>?id=xxx" -H "Cookie: $COOKIE" | python3 -m json.tool
```

### Step 5: 批量抓取（Python并发）

把下面的模板保存为脚本并运行：

```python
#!/usr/bin/env python3
"""
批量抓取模板 - 根据目标网站修改API URL
"""
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

# ============ 配置区（根据目标网站修改）============
LIST_API = "https://<网站>/api/list?pageSize=1000"
DETAIL_API_TEMPLATE = "https://<网站>/api/detail?id={key}"
ID_FIELD = "exerciseKey"  # 列表项中标识ID的字段
OUTPUT_DIR = Path("/path/to/output")
MAX_WORKERS = 5  # 并发数（太高会被限流）
# ====================================================

def get_cookie():
    """从浏览器获取cookie"""
    result = subprocess.run(
        ['agent-browser', 'eval', 'document.cookie'],
        capture_output=True, text=True
    )
    return result.stdout.strip()

def curl_json(url, cookie):
    """curl请求并解析JSON"""
    result = subprocess.run(
        ['curl', '-s', url, '-H', f'Cookie: {cookie}'],
        capture_output=True, text=True, timeout=15
    )
    try:
        return json.loads(result.stdout)
    except Exception as e:
        print(f"解析失败: {e}")
        return None

def main():
    cookie = get_cookie()

    # 1. 获取列表
    print("获取题目列表...")
    list_data = curl_json(LIST_API, cookie)
    items = list_data['data']['list']  # 根据实际响应结构调整
    print(f"找到 {len(items)} 道题")

    # 2. 并发获取详情
    details = []
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = {
            executor.submit(
                curl_json,
                DETAIL_API_TEMPLATE.format(key=item[ID_FIELD]),
                cookie
            ): item for item in items
        }

        for i, future in enumerate(as_completed(futures), 1):
            item = futures[future]
            detail = future.result()
            if detail and detail.get('code') == 0:
                details.append({**item, **detail['data']})
                print(f"[{i}/{len(items)}] ✓ {item.get('title', '')[:30]}")
            else:
                print(f"[{i}/{len(items)}] ✗ {item.get('title', '')[:30]}")

    # 3. 保存JSON
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_DIR / 'all.json', 'w', encoding='utf-8') as f:
        json.dump(details, f, ensure_ascii=False, indent=2)

    print(f"\n完成！保存到 {OUTPUT_DIR / 'all.json'}")
    return details

if __name__ == '__main__':
    main()
```

### Step 6: 分类整理

**重要**: 不要用脚本做关键词匹配分类，那样不准。应该让Claude读题目标题和描述，基于语义来分类。

推荐的分类流程：
1. 让Claude读取 `all.json` 的题目列表（标题+简短描述）
2. Claude基于语义判断每道题属于哪个知识点
3. 按知识点拆分到多个Markdown文件

**分类提示词模板**:
```
请基于题目的实际内容（不只是关键词），把这些题目分类到以下知识点：
- Promise异步
- 数组操作
- 数据结构（链表/树/栈/队列）
- 字符串处理
- 对象操作
- 函数编程（柯里化/compose）
- 算法（排序/搜索/DP）
- 前端实现（组件/动画/Hook）
- 其他

对每道题，输出：{title, category, difficulty, reason}
```

## 已验证网站

### fe.ecool.fun

```
列表API: /api/exercise/list
  参数: vid=9&tagId=26&pageSize=1000&exerciseCate=0

详情API: /api/exercise/practice/detail
  参数: vid=9&exerciseKey=<key>&tagId=26

字段映射:
  列表项ID: exerciseKey
  标题: title
  难度: level
  描述: data.desc
  答案: data.explanation
  要点: data.pivot
```

## 常见问题

**问题1: 接口返回未登录**
→ 确认用户已在浏览器登录，再执行`agent-browser eval 'document.cookie'`取cookie

**问题2: 请求被限流（429/503）**
→ 降低MAX_WORKERS到2-3，或在每次请求后加 `time.sleep(0.1)`

**问题3: API结构不清楚**
→ 先curl一条测试，`| python3 -m json.tool`看完整结构，再写脚本

**问题4: 需要翻页**
→ 优先尝试调大pageSize（1000/10000）一次拿完。真的有硬限制才循环分页。

**问题5: VIP题目**
→ 接口会返回`vipLimit: 1`，答案字段为空。跳过或标记为"需要会员"。

## 输出规范

完成后生成：
```
output/
├── all.json              # 完整JSON数据（备份用）
├── README.md             # 汇总索引（题数统计、分类列表）
└── <分类名>.md            # 按知识点分类的Markdown
                          # 每题包含：标题、难度、描述、答案
```

每个分类Markdown的模板：
```markdown
# <分类名>

共 N 题

## 1. <题目标题>

**难度**: X

**题目描述**:

<desc>

**答案解析**:

<explanation>

---
```

## 反爬合规

- 登录必须用户手动完成，不要尝试自动化登录
- 并发不要超过10（推荐5）
- 数据仅供个人学习，不要公开发布
- 遵守网站的robots.txt和服务条款

## 关键经验

1. **先探索再批量**: 花10分钟找API比硬抓2小时强
2. **pageSize要激进**: 直接设1000，能一次拿完就不分页
3. **并发5够用**: 再高容易被限流，拿不到就是0
4. **分类让Claude做**: 脚本关键词匹配会错分，语义判断更准
5. **保存原始JSON**: 一次抓取，反复整理，不要二次请求

## 不要做什么

- ❌ 不要逐个点击UI抓取（慢10倍）
- ❌ 不要用BeautifulSoup解析HTML（SPA没用）
- ❌ 不要用脚本关键词匹配做分类（不准）
- ❌ 不要硬编码cookie到脚本（用agent-browser动态取）
- ❌ 不要忽略错误（每条都要记录成功/失败）
