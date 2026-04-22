# CHANGELOG

변경 이력은 날짜 내림차순으로 기록합니다.
스펙 변경 시 PRD.md 업데이트 후 여기에 한 줄 요약을 추가하세요.

---

## 2026-04-22

- Backend: `ai-server/` FastAPI 보일러플레이트 완성 — core/config, core/database, models/summary, routers/summary, services/llm 구현.
- Backend: Groq(llama-3.3-70b-versatile) 기반 리뷰 요약 + 노포 지수 산출 API (`POST /api/summary`) 구현 및 동작 확인.
- Data: `scripts/pipeline/fetch_naver_reviews.py` 네이버 블로그 리뷰 수집 파이프라인 작성 완료 (22,139개 식당 421,695건 수집 완료).
- Chore: `.gitignore`에 `cvs/*.sql` 추가 (DB 덤프 파일 제외).

## 2026-04-21

- Docs: `RULES.md` AI 협업 가이드를 학습용 멘토링 규칙에서 모든 AI에 통용되는 실용 가이드로 교체. 주석 규칙에 JSDoc 형식 명시, HANDOFF.md 작업 완료 후 즉시 업데이트 규칙 추가.
- Docs: `HANDOFF.md` 현재 상태를 git 이력 기반으로 갱신, 백엔드/프론트 역할별 다음 할 일 분리 정리.
- Docs: `PRD.md` Phase 2 체크박스 실제 완료 상태 반영. Step 2-1 산출물에 카카오 카테고리 추가, Step 2-4 데이터 품질 이슈 섹션 신설 (프랜차이즈 혼입 및 좌표 오매핑 처리 전략 명시).
- Backend: `web/lib/db/schema.ts` 전 컬럼에 JSDoc `/** */` 주석 추가.
- Backend: `web/lib/db/add-comments.sql` DB 컬럼 코멘트 및 `updated_at` 자동 갱신 트리거 추가.
- Data: `scripts/pipeline/load_csv.py` 데이터 품질 개선 — `location` PostGIS 컬럼 저장, 카카오 카테고리 2단계 세그먼트 저장, 서울 주소 검증, 음식점 카테고리 검증, 서울특별시 전용 CSV 명시.
- Data: `scripts/pipeline/kakao_geocode.py` 폴백 검색에 서울 지역 조건 추가, `category_name` 반환 추가.
- Chore: `.gitignore`에 `cvs/*.csv` 추가 (공공데이터 대용량 CSV 제외).

## 2026-04-17

- Docs: 다음 LLM이 현재 작업 상태와 역할 경계를 바로 이어받을 수 있도록 `HANDOFF.md` 인수인계 문서를 추가.
- Docs: `README.md`와 `PRD.md`에 `HANDOFF.md` 우선 진입 경로를 명시해 작업 시작 순서를 고정.
- Backend: `web/actions/restaurant.ts` 조회 응답을 숫자 좌표로 정규화하고, `web/actions/review.ts` 리뷰 정렬을 최신순으로 수정.
- Backend: `web/actions/restaurant.ts`의 식당 목록/상세 조회 타입을 고정해 Phase 2용 데이터 계약을 명확화.
- Backend: `web/actions/review.ts`에 리뷰 작성/조회/수정/삭제 CRUD를 추가하고 응답 타입을 정규화.

## 2026-04-16

- Frontend: AI 검색, 리뷰 작성, 노포 제보 화면을 추가하고 공통 네비게이션/아이콘/도메인 컴포넌트 구조로 프론트 파일 구성을 정리.
- Frontend: Stitch 시안 기반으로 메인 탐색 화면과 식당 상세 화면 UI를 추가하고, 메인 카드/마커에서 상세 페이지로 이동하는 정적 라우팅 흐름을 연결.
- Frontend/Docs: `web/.env.local` 초기 생성 및 `web/next.config.ts` Turbopack 루트 고정, `PRD.md`의 Next.js 버전을 실제 코드 기준(v16)으로 정리해 프론트엔드 로컬 UI 작업 시작 환경 안정화.

## 2026-04-08

- Data: 전체 범위(서울 기준) 초기 데이터 로드 파이프라인 수행 완료 — 약 27,643개 중 최종 25,426개 DB 저장 완료, 실패 항목 약 2,217개는 실패 테이블 로깅 완료.
- Docs/Data: 프론트엔드 팀원 등 로컬 DB 환경 동기화를 위한 전체 데이터 백업 덤프 파일(`cvs/nopo_data_dump.sql`) 생성.
- Docs: `README.md`에 팀원 온보딩 시 로컬 DB에 sql 덤프 데이터 주입하는 방법 추가 가이드.

## 2026-04-07

- Data: `load_csv.py` 전체 데이터 투입으로 전환 — `max_count` 제한 제거, `Optional[int]` 처리 (Python 3.9 호환)
- Data: `load_csv.py` 배치 처리 + 체크포인트 재개 기능 추가 — 100개씩 카카오 API → DB 저장 반복, 중단 시 `logs/pipeline_progress.json`에서 이어서 실행 가능
- Data: `load_csv.py` 매칭 실패 항목 처리 추가 — 카카오 검색 결과 없는 항목을 `pipeline_match_failures` 테이블에 `reason: no_result` / `status: pending`으로 저장
- Data: `PYTHONUNBUFFERED=1` 환경변수로 `nohup` 실행 시 로그 버퍼링 문제 해결
- Backend: `web/actions/restaurant.ts` Server Actions 완성
  - `getRestaurantsByBounds(bounds, limit)` — 지도 뷰포트(NE/SW 좌표) 기반 식당 조회 신규 추가
  - `getRestaurantById(id)` — 리뷰 포함 상세 조회로 개선 (`with: { reviews }`)
  - `getAllRestaurants(limit)` — limit 파라미터 추가
- Backend: `web/lib/db/schema.ts` `restaurantsRelations` / `reviewsRelations` 추가 — Drizzle `with` 쿼리 지원
- Infra: `logs/` 디렉토리 추가 — 파이프라인 로그 및 체크포인트 저장 경로
- Docs: `PRD.md` 서비스 범위 명시 — v1은 서울 한정 (노포 27,643개), 전국 확장은 v2 이후 검토

## 2026-04-03

- Docs: 루트 `.env.example` 정비 — 누락된 `KAKAO_REST_API_KEY`, `PUBLIC_DATA_API_KEY` 키 추가 및 발급처 주석 보강
- Docs: `web/.env.example` 신규 생성 — Next.js 전용 환경변수 템플릿
- Docs: `README.md` 팀원 온보딩 가이드 작성 — 환경변수 세팅, Docker 실행, 각 서버 실행 방법 포함

## 2026-03-24

- 모노레포(Turborepo) → 단순 폴더 분리 방식으로 변경 (`web/`, `ai-server/`, `scripts/`)
- ORM: Prisma → Drizzle ORM으로 교체
- 프론트엔드: Next.js 16 (v16.2.1) 초기화 및 최신 버전 채택
- 지도 SDK: 네이버 지도 → 카카오맵 SDK로 변경
- 메뉴/이미지 자동 수집 제거 → 대표 메뉴 사용자 직접 입력 방식으로 변경
- 이미지 분석 노포 판별 기능 제거
- AI 리뷰 요약 출력 형태를 구조화된 JSON으로 확정 (`one_liner`, `good`, `bad`, `tags`, `representative_menu`, `nopo_score`, `sub_scores`)
- DB 스키마: `pipeline_match_failures` 테이블 추가 (매칭 실패 로그 수동 검토용)
- 로컬 DB 포트 충돌 방지를 위해 5432 -> 5433 포트 사용으로 변경 (`docker-compose.yml`, `.env.example`, `PRD.md` 반영)
- 문서 관리 규칙 확정: `PRD.md` (최신 스펙), `CHANGELOG.md` (변경 이력), `RULES.md` (프로젝트 규칙)

## 2026-03-26

- DB: Drizzle ORM 기반 `schema.ts` 스키마 구축 및 도커(PostgreSQL, PostGIS, pgvector) 마이그레이션 적용
- Data: 공공데이터 파이프라인 수집용 파이썬 스크립트 기초 뼈대 작성 (`fetch_public_data.py`)
- Docs: `RULES.md` 내에 'AI 협업 가이드(페어 프로그래밍 규칙 및 주석 관리 규칙)' 추가

## 2026-03-27

- Data: `fetch_public_data.py` 지능형 탐색 로직 구현 (1000개 요청, 페이지 무한 탐색, 20년 이상 노포 필터링)
- Data: `web/scripts/seed.ts`를 통해 프론트 테스트용 더미 시드 데이터(우래옥, 청진옥) 생성 및 DB 반영
- Backend: UI 연동을 위한 Next.js Server Actions(`getAllRestaurants`, `getRestaurantById`) 1차 뼈대 구축 완료

## 2026-03-30

- Backend: 사용자 리뷰 작성/조회 Server Actions 추가 (`web/actions/review.ts` — `createReview`, `getReviewsByRestaurantId`)

## 2026-04-01

- Data: 카카오 로컬 API 연동 및 주소 → 좌표(lat/lng) 변환 스크립트 완성 (`scripts/pipeline/kakao_geocode.py`)
- Data: 폴백(Fallback) 검색 로직 추가 (이름+주소 검색 실패 시 이름만으로 재시도)
- Data: 대용량 CSV 초기 로딩 스크립트 완성 (`scripts/pipeline/load_csv.py`) — 220만 건 중 서울 노포 27,643개 추출 성공
- Data: 풀 파이프라인(공공데이터 수집 → 카카오 좌표 보강 → DB 저장) 3단계 완성 및 테스트 통과 (19/20개 저장)
