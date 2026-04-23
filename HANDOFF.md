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
- **DB 검증 완료** — 좌표 전수 서울 범위 내, location 전부 있음, 식당당 평균 19건 리뷰.
- **FastAPI AI 서버 완성** — `ai-server/` Groq(llama-3.1-8b-instant) 기반 `POST /api/summary` 동작 확인.
- **중구 일괄 분석 진행 중** — 1,504개 중 222개 완료. Groq 무료 TPD 한도(100k) 소진으로 중단. 내일 UTC 리셋 후 재개.
  - 재실행 명령: `cd ai-server && source .venv/bin/activate && python3 batch_analyze.py --gu 중구`
  - 재실행 시 nopo_score IS NULL 조건으로 자동으로 이어서 처리됨.
- `web/actions/restaurant.ts` — 뷰포트/상세/전체 조회 Server Actions 구현 완료.
- 메인/상세/AI검색/제보/리뷰작성 화면 UI 완료 (실제 DB 데이터 연결은 아직 진행 전).

## AI 서버 실행 방법

```bash
cd /Users/sbcho/Documents/workspace/study/nopo-gpt/ai-server
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

- 환경변수: 루트 `../.env.local` 자동 로딩 (GROQ_API_KEY, DATABASE_URL, MODEL_NAME)
- Python 3.9 사용 중 (호환성 경고 무시해도 됨)

## 지금 이어서 할 일

**백엔드 (수빈) — 다음 우선순위**
1. 중구 일괄 분석 재개 (Groq TPD 리셋 후)
2. `web/lib/ai/` FastAPI HTTP 클라이언트 작성 — Next.js → FastAPI 연결
3. 식당 상세 Server Action에서 `POST /api/summary` 호출 연결
4. Phase 4: `services/embedding.py` + `routers/search.py` RAG 검색 구현

**프론트 (주하)**
1. 목업 데이터 제거 후 Server Actions 실제 연결
2. TanStack Query 세팅 및 캐싱 전략 적용
3. 반응형 레이아웃 마무리

## 주요 환경 변수 (.env.local)

```
DATABASE_URL=postgresql://nopo_user:nopo_password@127.0.0.1:5433/nopo_db
GROQ_API_KEY=...
MODEL_NAME=llama-3.1-8b-instant
KAKAO_REST_API_KEY=...
NAVER_CLIENT_ID=...
```

## 작업 원칙

- 백엔드 작업은 데이터와 계약을 먼저 고정한다.
- 프론트 작업은 UI와 상호작용만 담당한다.
- 애매한 필드는 `mock`인지 `DB 확장 대상`인지 먼저 분리한다.
- 변경 사항이 스펙이면 `PRD.md`를 먼저 갱신하고 `CHANGELOG.md`에 한 줄 남긴다.

## 다음 LLM을 위한 체크리스트

- 수빈(백엔드) 작업 브랜치: `backend` / 주하(프론트) 작업 브랜치: `frontend` (또는 `main`에서 직접)
- `git status`로 사용자가 만든 변경과 충돌하지 않는지 본다.
- `PRD.md`의 역할 분담과 병렬 협업 가이드를 먼저 읽는다.
- 현재 당장 해야 할 한 가지를 고른 뒤, 프론트 영역은 건드리지 않는다.
- FastAPI 서버는 `ai-server/` 에서 가상환경 활성화 후 실행해야 한다.
