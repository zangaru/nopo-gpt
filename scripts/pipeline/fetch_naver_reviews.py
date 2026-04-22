"""
네이버 블로그 리뷰 수집 파이프라인 (Phase 3)
DB의 restaurants 중 naver_blog 리뷰가 없는 식당을 대상으로
네이버 블로그 검색 API를 호출해 리뷰를 수집·저장합니다.

실행: python3 scripts/pipeline/fetch_naver_reviews.py

[핵심 설계 원칙]
- 50개씩 배치 처리: DB 조회 → 네이버 API → 리뷰 저장 반복
- 중단/재실행 안전: LEFT JOIN WHERE NULL로 항상 미수집 식당만 조회
  → 별도 체크포인트 불필요. 재실행하면 이미 처리된 식당은 자동 스킵
- API 제한 준수: 호출 간 0.1초 대기 (네이버 API 초당 10회 제한)
"""

import sys
sys.stdout.reconfigure(line_buffering=True)

import os
import re
import time
import requests
import psycopg2
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(__file__), '../../.env.local')
load_dotenv(dotenv_path=env_path)

DATABASE_URL = os.getenv("DATABASE_URL")
NAVER_CLIENT_ID = os.getenv("NAVER_CLIENT_ID")
NAVER_CLIENT_SECRET = os.getenv("NAVER_CLIENT_SECRET")
MAX_REVIEWS_PER_RESTAURANT = int(os.getenv("MAX_REVIEWS_PER_RESTAURANT", "20"))

NAVER_BLOG_URL = "https://openapi.naver.com/v1/search/blog.json"
BATCH_SIZE = 50


# ============================================================
# 1단계: DB에서 naver_blog 리뷰 없는 식당 전체 조회
# ============================================================
def fetch_all_restaurants_without_reviews() -> list[dict]:
    """
    실행 시작 시 naver_blog 리뷰가 없는 식당 ID를 전부 가져옵니다.
    고정 목록을 배치로 나눠 처리하므로, 루프 중 리뷰가 쌓여도
    쿼리 결과가 바뀌지 않아 무한 루프 없이 안전하게 종료됩니다.
    재실행 시 이미 처리된 식당은 LEFT JOIN WHERE NULL로 자동 제외됩니다.
    """
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    cur.execute("""
        SELECT r.id, r.name
        FROM restaurants r
        LEFT JOIN reviews rv
            ON rv.restaurant_id = r.id AND rv.source = 'naver_blog'
        WHERE rv.id IS NULL
        ORDER BY r.created_at
    """)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{"id": str(row[0]), "name": row[1]} for row in rows]


# ============================================================
# 2단계: 네이버 블로그 API 호출
# ============================================================
def strip_html(text: str) -> str:
    """네이버 API 응답의 HTML 태그(<b>, </b> 등)를 제거합니다."""
    return re.sub(r'<[^>]+>', '', text).strip()


def search_naver_blog(restaurant_name: str) -> list[dict]:
    """
    식당명으로 네이버 블로그를 검색하고 리뷰 텍스트 목록을 반환합니다.
    description은 최대 150자 요약이므로 content로 바로 활용합니다.
    """
    headers = {
        "X-Naver-Client-Id": NAVER_CLIENT_ID,
        "X-Naver-Client-Secret": NAVER_CLIENT_SECRET,
    }
    params = {
        "query": f"{restaurant_name} 맛집 후기",
        "display": MAX_REVIEWS_PER_RESTAURANT,
        "sort": "sim",
    }

    try:
        res = requests.get(NAVER_BLOG_URL, headers=headers, params=params, timeout=10)
        if res.status_code != 200:
            print(f"  ⚠️  네이버 API 오류 (status={res.status_code}): {restaurant_name}")
            return []

        items = res.json().get("items", [])
        reviews = []
        for item in items:
            content = strip_html(item.get("description", ""))
            if len(content) < 20:  # 너무 짧은 snippet 제외
                continue
            reviews.append({"content": content})
        return reviews

    except Exception as e:
        print(f"  ❌ 네이버 API 예외: {restaurant_name} — {e}")
        return []


# ============================================================
# 3단계: 리뷰 DB 저장
# ============================================================
def save_reviews_to_db(restaurant_id: str, reviews: list[dict]) -> int:
    if not reviews:
        return 0

    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    saved = 0

    for review in reviews:
        try:
            cur.execute("""
                INSERT INTO reviews (restaurant_id, source, content)
                VALUES (%s, 'naver_blog', %s)
            """, (restaurant_id, review["content"]))
            saved += 1
        except Exception as e:
            print(f"  ❌ 리뷰 저장 실패 (restaurant_id={restaurant_id}): {e}")
            conn.rollback()
            continue

    conn.commit()
    cur.close()
    conn.close()
    return saved


# ============================================================
# 메인 실행
# ============================================================
def run():
    print("=" * 55)
    print("🚀 NoPo-GPT 네이버 블로그 리뷰 수집 시작!")
    print("=" * 55 + "\n")

    if not NAVER_CLIENT_ID or not NAVER_CLIENT_SECRET:
        print("❌ .env.local에 NAVER_CLIENT_ID / NAVER_CLIENT_SECRET를 설정해주세요.")
        return

    all_restaurants = fetch_all_restaurants_without_reviews()
    total = len(all_restaurants)
    if total == 0:
        print("✅ 모든 식당에 이미 리뷰가 수집되어 있습니다.")
        return

    print(f"📋 naver_blog 리뷰 미수집 식당: {total:,}개\n")

    total_saved = 0

    for batch_start in range(0, total, BATCH_SIZE):
        batch = all_restaurants[batch_start:batch_start + BATCH_SIZE]
        batch_end = batch_start + len(batch)
        print(f"--- 배치 [{batch_start + 1}~{batch_end} / {total:,}] ---")

        for restaurant in batch:
            reviews = search_naver_blog(restaurant["name"])
            time.sleep(0.1)  # 네이버 API 초당 10회 제한

            if not reviews:
                print(f"  ⚠️  리뷰 없음: {restaurant['name']}")
                continue

            saved = save_reviews_to_db(restaurant["id"], reviews)
            total_saved += saved
            print(f"  ✅ {restaurant['name']} — {saved}건 저장 (누적: {total_saved}건)")

    print("\n" + "=" * 55)
    print(f"🎉 리뷰 수집 완료! 총 저장: {total_saved:,}건")
    print("=" * 55)


if __name__ == "__main__":
    run()
