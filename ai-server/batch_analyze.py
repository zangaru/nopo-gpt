"""
노포 지수 일괄 산출 배치 스크립트
DB에서 nopo_score가 없는 식당을 대상으로 LLM 분석을 실행합니다.

실행: python3 ai-server/batch_analyze.py --gu 중구
      python3 ai-server/batch_analyze.py          (전체)

[설계 원칙]
- 중단/재실행 안전: nopo_score IS NULL 조건으로 미분석 식당만 조회
- API 제한 준수: Groq 무료 30 RPM → 요청 간 2초 대기
- 에러 스킵: 분석 실패한 식당은 건너뛰고 계속 진행
"""

import sys
import os
import time
import argparse

sys.path.insert(0, os.path.dirname(__file__))
sys.stdout.reconfigure(line_buffering=True)

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), '../.env.local'))

from app.core.database import fetch_reviews, save_summary, get_connection
from app.services.llm import analyze_reviews

RATE_LIMIT_DELAY = 2.0  # Groq 무료 30 RPM → 2초 간격


def fetch_restaurants_to_analyze(gu: str = None) -> list[dict]:
    """nopo_score가 없는 식당 목록을 조회합니다."""
    conn = get_connection()
    cur = conn.cursor()

    if gu:
        cur.execute("""
            SELECT id, name, address FROM restaurants
            WHERE nopo_score IS NULL AND address LIKE %s
            ORDER BY created_at
        """, (f"%{gu}%",))
    else:
        cur.execute("""
            SELECT id, name, address FROM restaurants
            WHERE nopo_score IS NULL
            ORDER BY created_at
        """)

    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{"id": str(r[0]), "name": r[1], "address": r[2]} for r in rows]


def run(gu: str = None):
    target = f"{gu}" if gu else "전체"
    print("=" * 55)
    print(f"🚀 노포 지수 일괄 분석 시작 — {target}")
    print("=" * 55 + "\n")

    restaurants = fetch_restaurants_to_analyze(gu)
    total = len(restaurants)

    if total == 0:
        print("✅ 분석할 식당이 없습니다.")
        return

    print(f"📋 미분석 식당: {total:,}개\n")

    success = 0
    failed = 0

    for i, restaurant in enumerate(restaurants, 1):
        print(f"[{i}/{total}] {restaurant['name']} ({restaurant['address']})")

        try:
            reviews = fetch_reviews(restaurant["id"])
            if not reviews:
                print(f"  ⚠️  리뷰 없음 — 스킵")
                failed += 1
                continue

            result = analyze_reviews(reviews)
            save_summary(restaurant["id"], result.model_dump())
            print(f"  ✅ nopo_score: {result.nopo_score} / {result.one_liner}")
            success += 1

        except Exception as e:
            print(f"  ❌ 실패: {e}")
            failed += 1

        time.sleep(RATE_LIMIT_DELAY)

    print("\n" + "=" * 55)
    print(f"🎉 완료! 성공: {success:,}개 / 실패: {failed:,}개")
    print("=" * 55)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--gu", type=str, help="분석할 구 이름 (예: 중구, 종로구)")
    args = parser.parse_args()
    run(gu=args.gu)
