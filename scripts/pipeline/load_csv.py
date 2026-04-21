"""
[1회성 초기 세팅용] 대용량 CSV 로드 파이프라인
공공데이터포털에서 다운받은 전체 CSV를 읽어 로컬에서 필터링 후
카카오 API로 좌표를 보강하여 DB에 저장합니다.

실행: python3 scripts/pipeline/load_csv.py

[핵심 설계 원칙]
- 100개씩 배치 처리: 카카오 API → DB 저장 → 체크포인트 기록 반복
- 중단/재실행 안전: logs/pipeline_progress.json에 진행 위치 저장
  → 재실행 시 중단된 지점부터 자동으로 이어서 처리
- 중복 방지: ON CONFLICT DO NOTHING으로 DB 중복 삽입 차단
"""

import sys
# nohup 실행 시 stdout 버퍼링으로 로그가 안 찍히는 문제 방지
sys.stdout.reconfigure(line_buffering=True)

import os
import time
import json
import glob
import psycopg2
import pandas as pd
from datetime import datetime
from dotenv import load_dotenv

sys.path.append(os.path.dirname(__file__))
from kakao_geocode import search_kakao_place

env_path = os.path.join(os.path.dirname(__file__), '../../.env.local')
load_dotenv(dotenv_path=env_path)

DATABASE_URL = os.getenv("DATABASE_URL")
MAX_COUNT = int(os.getenv("MAX_COUNT", "0") or 0)
# 서울특별시 전용 CSV를 우선 사용, 없으면 첫 번째 CSV로 fallback
_seoul_csv = os.path.join(os.path.dirname(__file__), '../../cvs/식품_일반음식점_서울특별시.csv')
CSV_PATH = _seoul_csv if os.path.exists(_seoul_csv) else (
    glob.glob(os.path.join(os.path.dirname(__file__), '../../cvs/*.csv')) or [None]
)[0]

# 체크포인트 파일 경로 (진행 상황 저장)
CHECKPOINT_PATH = os.path.join(os.path.dirname(__file__), '../../logs/pipeline_progress.json')

# 한 번에 처리할 배치 크기
BATCH_SIZE = 100


# ============================================================
# 체크포인트: 진행 상황 저장/불러오기
# ============================================================
def load_checkpoint() -> int:
    """
    이전에 중단된 위치를 불러옵니다.
    처음 실행이면 0을 반환합니다.

    [학습 포인트] 왜 파일로 저장하나?
    파이썬 변수는 프로세스가 종료되면 사라지지만,
    파일은 디스크에 남아있어서 다음 실행 때도 읽을 수 있습니다.
    """
    if os.path.exists(CHECKPOINT_PATH):
        with open(CHECKPOINT_PATH, 'r') as f:
            data = json.load(f)
            last_index = data.get('last_index', 0)
            print(f"📌 체크포인트 발견! {last_index}번부터 이어서 시작합니다.")
            return last_index
    return 0


def save_checkpoint(last_index: int):
    """현재까지 처리한 마지막 인덱스를 파일에 저장합니다."""
    os.makedirs(os.path.dirname(CHECKPOINT_PATH), exist_ok=True)
    with open(CHECKPOINT_PATH, 'w') as f:
        json.dump({'last_index': last_index, 'updated_at': datetime.now().isoformat()}, f)


def clear_checkpoint():
    """파이프라인 완료 시 체크포인트 파일을 삭제합니다."""
    if os.path.exists(CHECKPOINT_PATH):
        os.remove(CHECKPOINT_PATH)
        print("🗑️  체크포인트 파일 삭제 완료 (전체 처리 완료)")


def normalize_phone(value) -> str:
    """CSV에서 숫자로 읽힌 전화번호를 최대한 원래 문자열 형태로 복원합니다."""
    if pd.isna(value):
        return ""

    phone = str(value).strip()
    if phone.endswith(".0"):
        phone = phone[:-2]

    return phone


# ============================================================
# 1단계: CSV 로컬 필터링 (API 호출 없음 — 매우 빠름!)
# ============================================================
def load_and_filter_csv(max_count: int = 0) -> list:
    """
    CSV 파일 전체를 pandas로 읽어 영업중 + 20년 이상 노포만 추려냅니다.

    [학습 포인트] pandas의 강력함:
    수백만 행짜리 파일도 for문 없이 조건식 한 줄로 필터링합니다.
    df[조건] 문법을 '벡터 연산'이라고 하며, for문보다 수십 배 빠릅니다.
    """
    print(f"📂 CSV 파일 읽는 중... (파일이 크면 조금 걸릴 수 있어요)")

    if not CSV_PATH or not os.path.exists(CSV_PATH):
        raise FileNotFoundError("cvs 폴더에서 CSV 파일을 찾지 못했습니다.")

    df = pd.read_csv(
        CSV_PATH,
        encoding='cp949',
        on_bad_lines='skip',
        low_memory=False,
        dtype={'전화번호': 'string'},
    )
    print(f"  총 {len(df):,}개의 식당 데이터를 읽었습니다.")

    current_year = datetime.now().year

    # 1. 영업중인 것만 필터
    df = df[df['상세영업상태명'] == '영업']
    print(f"  영업중 필터 후: {len(df):,}개")

    # 2. 인허가일자 파싱 및 20년 이상 필터
    # 날짜 문자열이 들어오면 최대한 원본의 연/월/일을 그대로 보존한다.
    df['인허가일자'] = pd.to_datetime(df['인허가일자'], errors='coerce')
    df = df.dropna(subset=['인허가일자'])
    df['개업일'] = df['인허가일자'].dt.date
    df['개업연도'] = df['인허가일자'].dt.year
    df['연차'] = current_year - df['개업연도']
    df = df[df['연차'] >= 20]
    print(f"  20년 이상 노포 필터 후: {len(df):,}개")

    if max_count > 0:
        df = df.head(max_count)
        print(f"  테스트 제한 적용 후: {len(df):,}개")

    print(f"\n✅ 최종 처리 대상: {len(df):,}개\n")

    candidates = []
    for _, row in df.iterrows():
        address = row.get('도로명주소') or row.get('지번주소', '')
        candidates.append({
            "name": str(row['사업장명']).strip(),
            "address": str(address).strip(),
            "category": str(row.get('업태구분명', '')),
            "phone": normalize_phone(row.get('전화번호', '')),
            "opened_at": row['개업일'].isoformat(),
        })

    return candidates


# ============================================================
# 2단계: 카카오 좌표 보강 (배치 단위)
# ============================================================
def enrich_batch_with_kakao(batch: list) -> tuple[list, list]:
    """배치(100개) 단위로 카카오 API를 호출해 좌표를 보강합니다."""
    enriched = []
    failed = []

    for c in batch:
        kakao = search_kakao_place(c["name"], c["address"])
        time.sleep(0.3)  # 카카오 API 호출 간격

        if not kakao:
            failed.append(c)
            continue

        # 음식점 카테고리 검증 — 관광명소, 주거시설 등 오매핑 방지
        kakao_category = kakao.get("category", "")
        if not kakao_category.startswith("음식점"):
            failed.append(c)
            continue

        # 서울 주소 검증 — 동명 타 지역 식당으로 오매핑 방지
        road_address = kakao.get("road_address", "")
        if not road_address.startswith("서울"):
            failed.append(c)
            continue

        c["lat"] = kakao["lat"]
        c["lng"] = kakao["lng"]
        c["address"] = road_address
        # 카카오 카테고리로 덮어쓰기 (공공데이터 업태구분명보다 정확)
        # category_name 형식: "음식점 > 한식 > 국수,칼국수" → 두 번째 세그먼트 사용 (카카오맵 표기 기준)
        kakao_category = kakao.get("category", "")
        if kakao_category:
            segments = kakao_category.split(" > ")
            c["category"] = segments[1].strip() if len(segments) >= 2 else segments[-1].strip()
        enriched.append(c)

    return enriched, failed


# ============================================================
# 3단계: DB 저장 (배치 단위)
# ============================================================
def save_batch_to_db(restaurants: list) -> int:
    """보강된 식당 배치를 DB에 저장합니다. 중복은 자동으로 건너뜁니다."""
    if not restaurants:
        return 0

    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    saved_count = 0

    for r in restaurants:
        try:
            cur.execute("""
                INSERT INTO restaurants (name, address, category, phone, lat, lng, opened_at, is_verified, location)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326))
                ON CONFLICT DO NOTHING
            """, (
                r["name"],
                r["address"],
                r.get("category"),
                r.get("phone") or None,
                r["lat"],
                r["lng"],
                r["opened_at"],
                False,
                r["lng"],  # ST_MakePoint는 경도(X) 먼저
                r["lat"],  # 위도(Y) 나중
            ))
            saved_count += 1
        except Exception as e:
            print(f"  ❌ 저장 실패: {r['name']} - {e}")
            conn.rollback()
            continue

    conn.commit()
    cur.close()
    conn.close()
    return saved_count


# ============================================================
# 3-2단계: 매칭 실패 항목 DB 저장
# ============================================================
def save_batch_failures_to_db(failed: list):
    """
    카카오 좌표 보강에 실패한 항목을 pipeline_match_failures 테이블에 저장합니다.
    나중에 수동으로 검토하거나 사용자 제보로 보완할 수 있어요.

    [PRD 디자인 연계]
    reason: 'no_result'     → 카카오에 상호명 자체가 없음
    reason: 'low_confidence' → 유사도 미달 (PRD 매칭 로직 구현 시)
    status: 'pending'       → 추후 수동 검토 대기 상태
    """
    if not failed:
        return

    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    for f in failed:
        try:
            cur.execute("""
                INSERT INTO pipeline_match_failures
                    (public_name, public_address, reason, status)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT DO NOTHING
            """, (
                f["name"],
                f["address"],
                "no_result",   # 카카오 검색 결과 0건
                "pending",     # 나중에 수동 검토/스킵 가능
            ))
        except Exception as e:
            print(f"  ❌ 실패 로그 저장 오류: {f['name']} - {e}")
            conn.rollback()
            continue

    conn.commit()
    cur.close()
    conn.close()

# ============================================================
# 메인 실행
# ============================================================
def run():
    print("=" * 55)
    print("🚀 NoPo-GPT CSV 초기 데이터 로딩 시작!")
    print("=" * 55 + "\n")

    # 1단계: CSV 전체 필터링
    all_candidates = load_and_filter_csv(max_count=MAX_COUNT)
    total = len(all_candidates)

    if not all_candidates:
        print("❌ 필터링된 후보가 없습니다.")
        return

    # 체크포인트에서 이어서 시작할 위치 불러오기
    start_index = load_checkpoint()

    total_saved = 0
    total_failed = 0

    print(f"🗺️  카카오 좌표 보강 + DB 저장 시작")
    print(f"   총 {total:,}개 중 {start_index}번부터 처리 ({total - start_index:,}개 남음)\n")

    # BATCH_SIZE(100)개씩 나눠서 처리
    for batch_start in range(start_index, total, BATCH_SIZE):
        batch_end = min(batch_start + BATCH_SIZE, total)
        batch = all_candidates[batch_start:batch_end]

        print(f"--- 배치 [{batch_start + 1} ~ {batch_end} / {total:,}] ---")

        # 2단계: 카카오 좌표 보강
        enriched, failed = enrich_batch_with_kakao(batch)

        # 3단계: DB 저장 (성공한 것)
        saved = save_batch_to_db(enriched)
        total_saved += saved
        total_failed += len(failed)

        # 3-2단계: 실패 항목도 DB에 기록 (나중에 수동 검토용)
        save_batch_failures_to_db(failed)

        print(f"  ✅ 저장 {saved}개 / ⚠️  실패 {len(failed)}개 → failures 테이블 기록 (누적 저장: {total_saved}개)\n")

        # 체크포인트 업데이트 (다음 배치 시작 위치 저장)
        save_checkpoint(batch_end)

    # 완료 후 체크포인트 삭제
    clear_checkpoint()

    print("=" * 55)
    print(f"🎉 전체 파이프라인 완료!")
    print(f"   총 저장: {total_saved:,}개 / 총 실패: {total_failed:,}개")
    print("=" * 55)


if __name__ == "__main__":
    run()
