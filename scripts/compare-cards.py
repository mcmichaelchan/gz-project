#!/usr/bin/env python3
"""
对比fe.ecool.fun题目和现有卡片，找出需要补充的题目
"""
import json
import re
from pathlib import Path

CARDS_DIR = Path("/Users/michaelchan/Projects/gz-project/cards")
ECOOL_DIR = Path("/Users/michaelchan/Projects/gz-project/output/ecool-raw")
NEW_CARDS_DIR = Path("/Users/michaelchan/Projects/gz-project/cards-new")


def get_existing_card_titles():
    """从现有卡片中提取标题"""
    titles = set()
    for md_file in CARDS_DIR.rglob("*.md"):
        try:
            content = md_file.read_text(encoding="utf-8")
            # 提取card_title
            match = re.search(r'^card_title:\s*["\']?(.+?)["\']?\s*$', content, re.MULTILINE)
            if match:
                title = match.group(1).strip().strip('"\'')
                # 标准化标题用于比较
                normalized = normalize_title(title)
                titles.add(normalized)
        except Exception as e:
            print(f"Error reading {md_file}: {e}")
    return titles


def normalize_title(title: str) -> str:
    """标准化标题用于比较"""
    # 移除特殊字符、空格、转小写
    normalized = re.sub(r'[？?！!。，,、；;：:""\'\'「」【】\[\]（）\(\)《》<>]', '', title)
    normalized = re.sub(r'\s+', '', normalized)
    normalized = normalized.lower()
    return normalized


def load_ecool_questions():
    """加载fe.ecool.fun题目"""
    questions = {}
    for json_file in ECOOL_DIR.glob("*.json"):
        if json_file.name == "summary.json":
            continue
        category = json_file.stem
        with open(json_file, 'r', encoding='utf-8') as f:
            data = json.load(f)
            questions[category] = data
    return questions


def find_missing_questions(existing_titles: set, ecool_questions: dict) -> dict:
    """找出缺失的题目"""
    missing = {}
    for category, questions in ecool_questions.items():
        missing[category] = []
        for q in questions:
            title = q.get('title', '')
            normalized = normalize_title(title)

            # 检查是否已存在
            if normalized not in existing_titles:
                # 检查是否有答案
                explanation = q.get('explanation', '')
                if explanation and explanation.strip():
                    missing[category].append(q)

    return missing


def create_card_markdown(question: dict, category: str) -> str:
    """创建卡片markdown内容"""
    import uuid

    card_id = str(uuid.uuid4())
    title = question.get('title', 'Untitled')
    explanation = question.get('explanation', '')
    pivot = question.get('pivot', '')
    level = question.get('level', 3)

    # 难度映射
    difficulty_map = {
        1: "easy",
        2: "easy",
        2.5: "easy",
        3: "medium",
        3.5: "medium",
        4: "hard",
        5: "hard"
    }
    difficulty = difficulty_map.get(level, "medium")

    # 分类映射
    module_map = {
        "ai": "ai",
        "场景题": "场景题",
        "工程化": "工程化",
        "react": "react",
        "性能优化": "性能优化"
    }
    module = module_map.get(category, category)

    # 构建答案内容
    body = explanation
    if pivot:
        body = f"**要点**: {pivot}\n\n{body}"

    frontmatter = f'''---
card_id: "{card_id}"
source_page_id: null
source_title: "{title}"
source_url: "https://fe.ecool.fun"
module: "{module}"
knowledge_type: "理解"
importance: "2-normal"
difficulty: "{difficulty}"
last_edited_at: null
related_question_ids: []
card_title: "{title}"
card_index: 1
card_total: 1
split_reason: "single_card"
title_path: []
warnings: []
---

# {title}

{body}
'''
    return frontmatter


def main():
    print("加载现有卡片标题...")
    existing_titles = get_existing_card_titles()
    print(f"现有卡片: {len(existing_titles)} 张")

    print("\n加载fe.ecool.fun题目...")
    ecool_questions = load_ecool_questions()
    total = sum(len(v) for v in ecool_questions.values())
    print(f"fe.ecool.fun题目: {total} 道")

    print("\n对比并找出缺失题目...")
    missing = find_missing_questions(existing_titles, ecool_questions)

    # 统计
    total_missing = sum(len(v) for v in missing.values())
    print(f"\n缺失题目: {total_missing} 道")
    for category, questions in missing.items():
        print(f"  - {category}: {len(questions)} 道")

    # 保存缺失题目列表
    NEW_CARDS_DIR.mkdir(parents=True, exist_ok=True)

    # 保存JSON汇总
    missing_json = {}
    for category, questions in missing.items():
        missing_json[category] = [
            {
                "title": q.get("title"),
                "level": q.get("level"),
                "exerciseKey": q.get("exerciseKey"),
                "has_answer": bool(q.get("explanation", "").strip())
            }
            for q in questions
        ]

    with open(NEW_CARDS_DIR / "missing-questions.json", 'w', encoding='utf-8') as f:
        json.dump(missing_json, f, ensure_ascii=False, indent=2)
    print(f"\n缺失题目列表保存到: {NEW_CARDS_DIR / 'missing-questions.json'}")

    # 生成卡片文件
    for category, questions in missing.items():
        if not questions:
            continue

        category_dir = NEW_CARDS_DIR / category
        category_dir.mkdir(parents=True, exist_ok=True)

        for i, q in enumerate(questions, 1):
            title = q.get('title', 'Untitled')
            # 创建安全的文件名
            safe_title = re.sub(r'[^\w一-鿿-]', '_', title)[:50]
            safe_title = re.sub(r'_+', '_', safe_title).strip('_')

            card_dir = category_dir / f"{safe_title}--{q.get('exerciseKey', '')[:8]}"
            card_dir.mkdir(parents=True, exist_ok=True)

            card_content = create_card_markdown(q, category)
            card_file = card_dir / "01.md"
            card_file.write_text(card_content, encoding='utf-8')

    print(f"\n新卡片已生成到: {NEW_CARDS_DIR}")


if __name__ == '__main__':
    main()
