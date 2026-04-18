"""
풀 파이프라인: 공공데이터 수집 → 카카오 좌표 보강 → PostgreSQL DB 저장
실행: python3 scripts/pipeline/run_pipeline.py

[학습 포인트] 이 파일은 우리가 만든 두 개의 모듈(fetch + kakao geocode)을
하나로 엮어주는 '지휘자(오케스트라)' 역할입니다.
"""

import os
import sys
import time
import psycopg2
import pandas as pd
from datetime import datetime
from dotenv import load_dotenv

# sys.path를 조작해서 같은 폴더(pipeline/)에 있는 다른 모듈을 import할 수 있게 합니다.
sys.path.append(os.path.dirname(__file__))
from kakao_geocode import search_kakao_place

env_path = os.path.join(os.path.dirname(__file__), '../../.env.local')
load_dotenv(dotenv_path=env_path)

PUBLIC_API_KEY = os.getenv("PUBLIC_DATA_API_KEY")
DATABASE_URL = os.getenv("DATABASE_URL")

# ============================================================
# 1단계: 공공데이터에서 찐 노포 필터링
# ============================================================
def fetch_nopo_candidates(page: int = 50, max_count: int = 5) -> list:
    """
    공공데이터 API에서 영업중이면서 20년 이상 된 노포 후보를 수집합니다.
    max_count개가 모일 때까지 페이지를 자동으로 넘깁니다.
    """
    import requests

    base_url = "https://apis.data.go.kr/1741000/general_restaurants/info"
    current_year = datetime.now().year
    candidates = []

    print(f"📡 공공데이터 수집 시작 (목표: 노포 {max_count}개)")

    while len(candidates) < max_count:
        url = f"{base_url}?serviceKey={PUBLIC_API_KEY}&pageNo={page}&numOfRows=100&type=json"

        try:
            res = requests.get(url)
            if res.status_code != 200:
                page += 1
                time.sleep(0.5)
                continue

            items = res.json().get('response', {}).get('body', {}).get('items', {}).get('item', [])
            if not items:
                print(f"  ({page}페이지) 더 이상 데이터 없음. 종료.")
                break

            for r in items:
                # 영업중 필터
                if r.get('DTL_SALS_STTS_NM') != "영업/정상":
                    continue

                # 20년 이상 노포 필터
                opened_date = r.get('LCPMT_YMD', '')
                if not opened_date or len(str(opened_date).strip()) < 4:
                    continue

                opened_at = pd.to_datetime(str(opened_date).strip(), errors="coerce")
                if pd.isna(opened_at):
                    continue

                opened_year = int(opened_at.year)
                if (current_year - opened_year) < 20:
                    continue

                candidates.append({
                    "name": r.get('BPLC_NM', '').strip(),
                    "address": r.get('LOTNO_ADDR', r.get('ROAD_NM_ADDR', '')).strip(),
                    "category": r.get('BZSTAT_SE_NM', ''),
                    "phone": r.get('TELNO', ''),
                    "opened_at": opened_at.date().isoformat(),
                })
                print(f"  🎉 노포 발견: {r.get('BPLC_NM')} ({current_year - opened_year}년)")

                if len(candidates) >= max_count:
                    break

            page += 1
            time.sleep(0.3)

        except Exception as e:
            print(f"  ❌ 수집 에러: {e}")
            break

    return candidates


# ============================================================
# 2단계: 카카오 좌표 보강
# ============================================================
def enrich_with_kakao(candidates: list) -> list:
    """각 후보 식당의 이름/주소로 카카오 API를 조회해 lat/lng 좌표를 보강합니다."""

    enriched = []
    print(f"\n🗺️  카카오 좌표 보강 시작 ({len(candidates)}개)")

    for c in candidates:
        kakao = search_kakao_place(c["name"], c["address"])
        time.sleep(0.3)

        if not kakao:
            print(f"  ⚠️  좌표 없음 → 건너뜀: {c['name']}")
            continue

        c["lat"] = kakao["lat"]
        c["lng"] = kakao["lng"]
        c["kakao_place_id"] = kakao["kakao_place_id"]
        if kakao.get("road_address"):
            c["address"] = kakao["road_address"]

        enriched.append(c)
        print(f"  ✅ 좌표 확보: {c['name']} → ({c['lat']}, {c['lng']})")

    return enriched


# ============================================================
# 3단계: PostgreSQL DB에 저장 (psycopg2 사용)
# ============================================================
def save_to_db(restaurants: list):
    """
    보강된 식당 데이터를 PostgreSQL restaurants 테이블에 저장합니다.

    [학습 포인트] ON CONFLICT DO NOTHING:
    같은 데이터가 이미 DB에 있으면 에러 없이 조용히 건너뜁니다.
    파이프라인을 여러 번 실행해도 중복 삽입이 발생하지 않습니다!
    """

    print(f"\n💾 DB 저장 시작 ({len(restaurants)}개)")

    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    saved_count = 0
    for r in restaurants:
        try:
            cur.execute("""
                INSERT INTO restaurants (name, address, category, phone, lat, lng, opened_at, is_verified)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT DO NOTHING
            """, (
                r["name"],
                r["address"],
                r.get("category"),
                r.get("phone"),
                r["lat"],
                r["lng"],
                r["opened_at"],
                False
            ))
            saved_count += 1
            print(f"  💿 저장 완료: {r['name']}")
        except Exception as e:
            print(f"  ❌ 저장 실패: {r['name']} - {e}")
            conn.rollback()
            continue

    conn.commit()
    cur.close()
    conn.close()

    print(f"\n🎉 총 {saved_count}개의 노포 데이터가 DB에 저장되었습니다!")


# ============================================================
# 메인 실행
# ============================================================
def run():
    print("=" * 55)
    print("🚀 NoPo-GPT 데이터 파이프라인 풀 가동!")
    print("=" * 55 + "\n")

    # 1단계: 공공데이터 수집
    candidates = fetch_nopo_candidates(page=50, max_count=5)
    if not candidates:
        print("❌ 수집된 노포 후보가 없습니다. 종료.")
        return

    # 2단계: 카카오 좌표 보강
    enriched = enrich_with_kakao(candidates)
    if not enriched:
        print("❌ 좌표 보강 성공한 식당이 없습니다. 종료.")
        return

    # 3단계: DB 저장
    save_to_db(enriched)

    print("\n✨ 파이프라인 완료!")


if __name__ == "__main__":
    run()
