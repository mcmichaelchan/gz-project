#!/usr/bin/env python3
"""
批量抓取 fe.ecool.fun 题目
根据SKILL.md中的接口说明
"""
import json
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_URL = "https://fe.ecool.fun"
OUTPUT_DIR = Path("/Users/michaelchan/Projects/gz-project/output/ecool-raw")
MAX_WORKERS = 5

# 要抓取的分类 - 所有分类都需要vid=9
CATEGORIES = {
    "ai": {"vid": "9", "tagId": "77"},
    "场景题": {"vid": "9", "tagId": "75"},
    "工程化": {"vid": "9", "tagId": "28"},
    "react": {"vid": "9", "tagId": "13"},
    "性能优化": {"vid": "9", "tagId": "20"},
}

# Cookie缓存
CACHED_COOKIE = None


def get_cookie():
    """从浏览器获取cookie"""
    global CACHED_COOKIE
    if CACHED_COOKIE:
        return CACHED_COOKIE

    result = subprocess.run(
        ['agent-browser', 'eval', 'document.cookie'],
        capture_output=True, text=True
    )
    cookie = result.stdout.strip().strip('"')
    if not cookie or 'utoken' not in cookie:
        raise Exception("未获取到登录cookie，请确保浏览器已登录 fe.ecool.fun")
    CACHED_COOKIE = cookie
    return cookie


def curl_json(url, cookie, timeout=15):
    """curl请求并解析JSON"""
    try:
        result = subprocess.run(
            ['curl', '-s', '-H', f'Cookie: {cookie}', url],
            capture_output=True, text=True, timeout=timeout
        )
        return json.loads(result.stdout)
    except Exception as e:
        print(f"解析失败: {e}, url: {url}")
        return None


def fetch_list(cookie, params: dict) -> list:
    """获取题目列表"""
    # 构建查询参数
    query_parts = []
    if "vid" in params:
        query_parts.append(f"vid={params['vid']}")
    if "tagId" in params:
        query_parts.append(f"tagId={params['tagId']}")
    query_parts.append("pageSize=1000")
    query_parts.append("exerciseCate=0")

    query = "&".join(query_parts)
    url = f"{BASE_URL}/api/exercise/list?{query}"

    print(f"获取列表: {url}")
    data = curl_json(url, cookie)

    if not data:
        print(f"获取列表失败")
        return []

    # 解析列表数据
    items = data.get('data', {}).get('list', [])
    print(f"找到 {len(items)} 道题")
    return items


def fetch_detail(cookie, exercise_key: str, params: dict) -> dict | None:
    """获取题目详情"""
    # 构建查询参数
    query_parts = []
    if "vid" in params:
        query_parts.append(f"vid={params['vid']}")
    query_parts.append(f"exerciseKey={exercise_key}")
    if "tagId" in params:
        query_parts.append(f"tagId={params['tagId']}")

    query = "&".join(query_parts)
    url = f"{BASE_URL}/api/exercise/practice/detail?{query}"

    data = curl_json(url, cookie)

    if not data or data.get('code') != 0:
        return None

    return data.get('data', {})


def fetch_category(cookie, name: str, params: dict) -> list:
    """抓取单个分类的所有题目"""
    print(f"\n{'='*50}")
    print(f"开始抓取分类: {name}")
    print(f"参数: {params}")

    # 1. 获取列表
    items = fetch_list(cookie, params)
    if not items:
        return []

    # 2. 并发获取详情
    details = []
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = {
            executor.submit(fetch_detail, cookie, item.get('exerciseKey'), params): item
            for item in items
        }

        for i, future in enumerate(as_completed(futures), 1):
            item = futures[future]
            try:
                detail = future.result()
                if detail:
                    # 合并列表和详情数据
                    merged = {
                        **item,
                        "detail": detail,
                        "desc": detail.get('desc', ''),
                        "explanation": detail.get('explanation', ''),
                        "pivot": detail.get('pivot', ''),
                    }
                    details.append(merged)
                    print(f"[{i}/{len(items)}] ✓ {item.get('title', '')[:30]}")
                else:
                    print(f"[{i}/{len(items)}] ✗ {item.get('title', '')[:30]}")
            except Exception as e:
                print(f"[{i}/{len(items)}] ✗ {item.get('title', '')[:30]} - {e}")

    print(f"分类 {name} 完成，共 {len(details)} 题")
    return details


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    print("获取cookie...")
    cookie = get_cookie()
    print(f"Cookie: {cookie[:50]}...")

    all_questions = {}

    for name, params in CATEGORIES.items():
        questions = fetch_category(cookie, name, params)
        all_questions[name] = questions

        # 保存每个分类的JSON
        output_file = OUTPUT_DIR / f"{name}.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(questions, f, ensure_ascii=False, indent=2)
        print(f"保存到: {output_file}")

    # 保存汇总
    total = sum(len(v) for v in all_questions.values())
    summary = {
        "total": total,
        "categories": {k: len(v) for k, v in all_questions.items()}
    }

    summary_file = OUTPUT_DIR / "summary.json"
    with open(summary_file, 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)

    print(f"\n{'='*50}")
    print(f"全部完成！共 {total} 题")
    print(f"分类统计: {summary['categories']}")
    print(f"保存目录: {OUTPUT_DIR}")


if __name__ == '__main__':
    main()
