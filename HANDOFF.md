# NoPo-GPT 작업 인수인계

이 문서는 다른 LLM이나 다음 작업자가 바로 이어서 작업할 수 있도록 만든 현재 상태 요약입니다.  
읽는 순서는 `HANDOFF.md` -> `PRD.md` -> `CHANGELOG.md` -> 관련 코드 순서로 잡으면 됩니다.

## 목적

- 백엔드/AI 작업의 현재 진행 상태를 빠르게 파악한다.
- 프론트 담당 영역과 백엔드 담당 영역을 분리한다.
- 다음 작업을 자동으로 이어서 선택할 수 있게 한다.

## 역할 경계

- 수빈 담당: DB, Drizzle 스키마, Server Actions, FastAPI, 데이터 파이프라인, AI 로직, 배포 인프라.
- 주하 담당: Next.js UI, 지도 화면, 반응형 레이아웃, 디자인 시스템, 프론트 상호작용.
- 금지 사항: 백엔드 담당이 프론트의 시각적 완성도 작업이나 UI 디테일 보완까지 대신하지 않는다.

## 현재 상태

- 로컬 Docker DB(`nopo-db` 컨테이너, `nopo_db` 데이터베이스)가 프로젝트의 기준 DB다.
- **DB 적재 완료** — restaurants 22,396개 / reviews(naver_blog) 421,695건 저장 완료.
- DB 검증 완료: 좌표 전수 서울 범위 내, location 전부 있음, 식당당 평균 리뷰 19건.
- 파이프라인 품질 개선 완료: location PostGIS 저장, 카카오 카테고리 2단계 저장, 서울 주소 검증, 음식점 카테고리 검증.
- `scripts/pipeline/fetch_naver_reviews.py` 작성 완료 (Phase 3 리뷰 수집 스크립트).
- `web/actions/restaurant.ts`에 뷰포트/상세/전체 조회 Server Actions 구현 완료.
- 메인/상세/AI검색/제보/리뷰작성 화면 UI 완료 (실제 DB 데이터 연결은 아직 진행 전).
- `web/lib/db/schema.ts` JSDoc 주석 + DB 컬럼 코멘트 + `updated_at` 트리거 적용 완료.
- `ai-server/` FastAPI 보일러플레이트 완성 — Groq(llama-3.3-70b-versatile) 기반 `POST /api/summary` 동작 확인.

## 지금 이어서 할 일

**백엔드 (수빈) — Phase 3 진행 중**
1. ~~DB 데이터 검증~~ ✅
2. ~~네이버 블로그 API 리뷰 수집 스크립트 작성~~ ✅
3. ~~FastAPI 보일러플레이트 완성~~ ✅
4. ~~LLM 리뷰 요약 + 노포 지수 산출 API (`POST /api/summary`)~~ ✅
5. 중구 전체 식당 일괄 분석 (배치 스크립트 작성)
6. FastAPI 서버 Next.js 연결
7. 프론트 UI와 실제 DB 데이터 연결 (Server Actions → 카카오맵 마커 렌더링)

**프론트 (주하)**
1. 목업 데이터 제거 후 Server Actions 실제 연결
2. TanStack Query 세팅 및 캐싱 전략 적용
3. 반응형 레이아웃 마무리

## 작업 원칙

- 백엔드 작업은 데이터와 계약을 먼저 고정한다.
- 프론트 작업은 UI와 상호작용만 담당한다.
- 애매한 필드는 `mock`인지 `DB 확장 대상`인지 먼저 분리한다.
- 변경 사항이 스펙이면 `PRD.md`를 먼저 갱신하고 `CHANGELOG.md`에 한 줄 남긴다.

## 다음 LLM을 위한 체크리스트

- 현재 브랜치 상태를 확인한다.
- `git status`로 사용자가 만든 변경과 충돌하지 않는지 본다.
- `PRD.md`의 역할 분담과 병렬 협업 가이드를 먼저 읽는다.
- 현재 당장 해야 할 한 가지를 고른 뒤, 프론트 영역은 건드리지 않는다.

