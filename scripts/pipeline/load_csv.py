"""
[1회성 초기 세팅용] 대용량 CSV 로드 파이프라인
공공데이터포털에서 다운받은 전체 CSV를 읽어 로컬에서 필터링 후
카카오 API로 좌표를 보강하여 DB에 저장합니다.

실행: python3 scripts/pipeline/load_csv.py

[학습 포인트] API 방식 vs CSV 방식의 차이:
- API 방식: 100건씩 수백만 번 요청 → 수십 시간 소요
- CSV 방식: 로컬에서 수백만 건 순식간에 필터링 → 20년+ 영업중인 수천 건만 추려냄
           그 수천 건만 카카오 API에 요청 → 훨씬 효율적!
"""

import os
import sys
import time
import psycopg2
import pandas as pd
from datetime import datetime
from dotenv import load_dotenv

sys.path.append(os.path.dirname(__file__))
from kakao_geocode import search_kakao_place

env_path = os.path.join(os.path.dirname(__file__), '../../.env.local')
load_dotenv(dotenv_path=env_path)

DATABASE_URL = os.getenv("DATABASE_URL")

CSV_PATH = os.path.join(os.path.dirname(__file__), '../../cvs/식품_일반음식점.csv')


# ============================================================
# 1단계: CSV 로컬 필터링 (API 호출 없음 — 매우 빠름!)
# ============================================================
def load_and_filter_csv(max_count: int = 20) -> list:
    """
    CSV 파일 전체를 pandas로 읽어 영업중 + 20년 이상 노포만 추려냅니다.
    
    [학습 포인트] pandas의 강력함:
    수백만 행짜리 파일도 for문 없이 조건식 한 줄로 필터링합니다.
    df[조건] 문법을 '벡터 연산'이라고 하며, for문보다 수십 배 빠릅니다.
    """
    
    print(f"📂 CSV 파일 읽는 중... (파일이 크면 조금 걸릴 수 있어요)")
    
    df = pd.read_csv(CSV_PATH, encoding='cp949', on_bad_lines='skip', low_memory=False)
    print(f"  총 {len(df):,}개의 식당 데이터를 읽었습니다.")
    
    current_year = datetime.now().year
    
    # 1. 영업중인 것만 필터 (상세영업상태명 == '영업')
    df = df[df['상세영업상태명'] == '영업']
    print(f"  영업중 필터 후: {len(df):,}개")
    
    # 2. 인허가일자 파싱 (문자열 → 연도 숫자)
    # [학습 포인트] pd.to_datetime: 문자열을 날짜 타입으로 변환. errors='coerce'는 변환 실패 시 NaT(Not a Time)으로 처리
    df['인허가일자'] = pd.to_datetime(df['인허가일자'], errors='coerce')
    df = df.dropna(subset=['인허가일자'])  # 날짜가 없는 행 제거
    
    # 3. 개업 연도 계산 후 20년 이상만 필터
    df['개업연도'] = df['인허가일자'].dt.year
    df['연차'] = current_year - df['개업연도']
    df = df[df['연차'] >= 20]
    print(f"  20년 이상 노포 필터 후: {len(df):,}개")
    
    # 4. 서울 지역만 우선 추려내기 (나중에 전국으로 확장 가능)
    df = df[df['도로명주소'].str.startswith('서울', na=False) | 
            df['지번주소'].str.startswith('서울', na=False)]
    print(f"  서울 지역 필터 후: {len(df):,}개")
    
    # 5. max_count개만 추출 (테스트용 - 실서비스 때는 이 줄을 제거하면 전체 처리!)
    df = df.head(max_count)
    print(f"\n✅ 최종 처리 대상: {len(df)}개 (테스트 모드: 최대 {max_count}개 제한)\n")
    
    # pandas DataFrame → 파이썬 리스트로 변환
    candidates = []
    for _, row in df.iterrows():
        address = row.get('도로명주소') or row.get('지번주소', '')
        candidates.append({
            "name": str(row['사업장명']).strip(),
            "address": str(address).strip(),
            "category": str(row.get('업태구분명', '')),
            "phone": str(row.get('전화번호', '')) if pd.notna(row.get('전화번호')) else '',
            "opened_year": int(row['개업연도']),
        })
    
    return candidates


# ============================================================
# 2단계: 카카오 좌표 보강
# ============================================================
def enrich_with_kakao(candidates: list) -> list:
    """각 후보 식당의 이름/주소로 카카오 API를 조회해 lat/lng 좌표를 보강합니다."""
    
    enriched = []
    failed = []
    print(f"🗺️  카카오 좌표 보강 시작 ({len(candidates)}개)")
    
    for i, c in enumerate(candidates, 1):
        print(f"  [{i}/{len(candidates)}] {c['name']} 검색 중...")
        kakao = search_kakao_place(c["name"], c["address"])
        time.sleep(0.3)
        
        if not kakao:
            failed.append(c)
            print(f"    ⚠️  좌표 없음 → 매칭 실패 목록에 추가")
            continue
        
        c["lat"] = kakao["lat"]
        c["lng"] = kakao["lng"]
        if kakao.get("road_address"):
            c["address"] = kakao["road_address"]
        
        enriched.append(c)
        print(f"    ✅ ({c['lat']}, {c['lng']})")
    
    print(f"\n  좌표 확보: {len(enriched)}개 / 매칭 실패: {len(failed)}개")
    return enriched


# ============================================================
# 3단계: DB 저장
# ============================================================
def save_to_db(restaurants: list):
    """보강된 식당 데이터를 DB에 저장합니다. 중복은 자동으로 건너뜁니다."""
    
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
                r.get("phone") or None,
                r["lat"],
                r["lng"],
                f"{r['opened_year']}-01-01",
                False
            ))
            saved_count += 1
        except Exception as e:
            print(f"  ❌ 저장 실패: {r['name']} - {e}")
            conn.rollback()
            continue
    
    conn.commit()
    cur.close()
    conn.close()
    
    print(f"🎉 총 {saved_count}개 저장 완료!")


# ============================================================
# 메인 실행
# ============================================================
def run():
    print("=" * 55)
    print("🚀 NoPo-GPT CSV 초기 데이터 로딩 시작!")
    print("=" * 55 + "\n")
    
    # 테스트로 20개만 먼저 처리 (성공하면 max_count를 늘려서 전체 처리)
    candidates = load_and_filter_csv(max_count=20)
    if not candidates:
        print("❌ 필터링된 후보가 없습니다.")
        return
    
    enriched = enrich_with_kakao(candidates)
    if not enriched:
        print("❌ 좌표 보강 성공한 식당이 없습니다.")
        return
    
    save_to_db(enriched)
    print("\n✨ CSV 초기 로딩 완료!")


if __name__ == "__main__":
    run()
