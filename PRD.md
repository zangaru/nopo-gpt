# NoPo-GPT — AI 기반 노포 큐레이션 서비스

> 작업 상태와 다음 액션은 [HANDOFF.md](./HANDOFF.md)에서 먼저 확인하고, 스펙은 이 문서를 기준으로 본다.

## 프로젝트 개요

- **서비스명**: NoPo-GPT
- **컨셉**: 공공데이터 + 카카오/네이버 API + LLM을 조합하여, AI가 리뷰를 분석하고 진정한 '노포 감성'을 찾아주는 지능형 맛집 가이드
- **서비스 범위**: 서울 한정 (v1 기준)
  - 공공데이터 기준 서울 노포 약 27,643개 대상
  - 전국 확장(169,000+개)은 임베딩 비용·DB 용량 이슈로 v2 이후 검토
- **팀 구성**:
  - 수빈 (Backend / AI) — Next.js Server Actions + FastAPI + 데이터 파이프라인
  - 주하 (Frontend / UX) — Next.js UI + 카카오맵 + 디자인 시스템

---

## 기술 스택

### Frontend

| 구분      | 기술                       |
| --------- | -------------------------- |
| Framework | Next.js 16 (App Router)    |
| Library   | React 19                   |
| Language  | TypeScript 5 (Strict mode) |
| Styling   | Tailwind CSS + shadcn/ui   |
| 상태 관리 | TanStack Query             |
| 지도      | 카카오맵 SDK               |

### Backend & AI

| 구분       | 기술                                 |
| ---------- | ------------------------------------ |
| API 레이어 | Next.js Server Actions               |
| AI 서버    | Python 3.11 + FastAPI                |
| LLM 연동   | LangChain + OpenAI API (GPT-4o-mini) |
| Database   | PostgreSQL + PostGIS + pgvector      |
| ORM        | Drizzle ORM                          |
| 컨테이너   | Docker / Docker Compose              |

### 배포

| 대상               | 플랫폼                |
| ------------------ | --------------------- |
| Frontend (Next.js) | Vercel                |
| AI 서버 (FastAPI)  | Render 또는 AWS       |
| Database           | Supabase 또는 Railway |
| CI/CD              | GitHub Actions        |

### 외부 API

| API                              | 용도                              |
| -------------------------------- | --------------------------------- |
| 공공데이터포털 일반음식점 인허가 | 영업개시일 기반 노포 필터링       |
| 카카오 Local API                 | 좌표 변환, 상세 정보 보강         |
| 네이버 검색 API (블로그)         | 리뷰 텍스트 수집                  |
| OpenAI API                       | 리뷰 요약, 노포 지수, 임베딩 생성 |

---

## 디렉토리 구조

> 모노레포 없이 단순 폴더 분리 방식 사용. 패키지 매니저는 pnpm.

```
nopo-gpt/
├── web/                            # Next.js 16 App Router
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (main)/
│   │   │   ├── page.tsx            # 메인 지도 페이지
│   │   │   ├── restaurant/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx    # 식당 상세 페이지
│   │   │   └── search/
│   │   │       └── page.tsx        # 자연어 검색 페이지
│   │   ├── api/                    # Route Handlers (외부 webhook 등)
│   │   └── layout.tsx
│   ├── actions/                    # Server Actions
│   │   ├── restaurant.ts
│   │   ├── review.ts
│   │   └── search.ts
│   ├── components/
│   │   ├── ui/                     # shadcn/ui 기반 공통 컴포넌트
│   │   ├── map/                    # 카카오맵 관련 컴포넌트
│   │   ├── restaurant/             # 식당 관련 컴포넌트
│   │   └── ai/                     # AI 결과 표시 컴포넌트 (스트리밍 UI 등)
│   ├── hooks/                      # 커스텀 훅
│   ├── lib/
│   │   ├── db/                     # Drizzle ORM 설정 및 쿼리
│   │   ├── kakao/                  # 카카오 API 클라이언트
│   │   ├── ai/                     # FastAPI AI 서버 HTTP 클라이언트
│   │   ├── naver/                  # 네이버 API 클라이언트
│   │   └── utils.ts
│   ├── scripts/
│   │   └── seed.ts                 # DB 초기 데이터 삽입 (Drizzle ORM 사용)
│   └── types/                      # 전역 TypeScript 타입 정의
│
├── ai-server/                      # FastAPI (Python)
│   ├── app/
│   │   ├── main.py
│   │   ├── core/                   # 설정 및 공통 모듈
│   │   │   ├── config.py           # 환경변수 로딩 (pydantic-settings)
│   │   │   └── database.py         # DB 연결 설정
│   │   ├── routers/
│   │   │   ├── summary.py          # 리뷰 요약 API
│   │   │   └── search.py           # 벡터 검색 API
│   │   ├── services/
│   │   │   ├── llm.py              # LangChain LLM 로직
│   │   │   ├── embedding.py        # 임베딩 생성 및 저장
│   │   │   └── nopo_score.py       # 노포 지수 산출 로직
│   │   └── models/                 # Pydantic 모델
│   ├── .env.example                # 환경변수 템플릿
│   ├── requirements.txt
│   └── Dockerfile
│
├── scripts/
│   └── pipeline/                   # 데이터 수집 파이프라인 (Python)
│       ├── fetch_public_data.py    # 공공데이터 수집
│       ├── enrich_kakao.py         # 카카오 API 좌표 보강
│       ├── fetch_naver_reviews.py  # 네이버 블로그 리뷰 수집
│       └── run_pipeline.py         # 전체 파이프라인 실행
│
├── docker-compose.yml
├── .env.example                    # 루트 환경변수 템플릿
├── PRD.md
├── CHANGELOG.md
├── RULES.md
└── README.md
```

---

## 데이터베이스 스키마

```sql
-- 식당 테이블
CREATE TABLE restaurants (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(100) NOT NULL,
  address     VARCHAR(255) NOT NULL,
  category    VARCHAR(50),
  phone       VARCHAR(20),
  lat         DECIMAL(10, 8) NOT NULL,
  lng         DECIMAL(11, 8) NOT NULL,
  opened_at   DATE,                        -- 공공데이터 영업개시일
  nopo_score  DECIMAL(3, 1),               -- AI 산출 노포 지수 (0~10)
  summary     TEXT,                        -- AI 생성 한 줄 요약
  is_verified BOOLEAN DEFAULT false,       -- 관리자 승인 여부
  location    GEOMETRY(Point, 4326),       -- PostGIS 위치 정보
  embedding   VECTOR(1536),               -- pgvector 리뷰 임베딩
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- 리뷰 테이블
CREATE TABLE reviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(id),
  source        VARCHAR(20) DEFAULT 'user', -- 'user' | 'naver_blog'
  content       TEXT NOT NULL,
  rating        SMALLINT CHECK (rating BETWEEN 1 AND 5),
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- 유저 테이블
CREATE TABLE users (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email      VARCHAR(255) UNIQUE NOT NULL,
  nickname   VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 매칭 실패 로그 테이블 (수동 검토용)
CREATE TABLE pipeline_match_failures (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_name     VARCHAR(100) NOT NULL,  -- 공공데이터 상호명
  public_address  VARCHAR(255) NOT NULL,  -- 공공데이터 주소
  kakao_results   JSONB,                  -- 카카오 검색 결과 원본 (검토용)
  reason          VARCHAR(50),            -- 'no_result' | 'low_confidence' | 'multiple_candidates'
  status          VARCHAR(20) DEFAULT 'pending',  -- 'pending' | 'resolved' | 'skipped'
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- 위치 기반 검색 인덱스
CREATE INDEX idx_restaurants_location ON restaurants USING GIST(location);
-- 벡터 검색 인덱스
CREATE INDEX idx_restaurants_embedding ON restaurants USING ivfflat(embedding vector_cosine_ops);
```

---

## 핵심 기능 명세

### 1. 지도 기반 노포 조회

- 카카오맵 위에 노포 마커 표시
- 지도 이동 시 현재 뷰포트 기준 식당 리스트 동적 갱신
- 마커 클러스터링 (줌 레벨에 따라 그룹화)
- 식당 마커 클릭 시 인포윈도우 팝업 (이름, 노포 지수, 한 줄 요약)

### 2. 식당 상세 페이지 — AI 분석 구조

LLM 프롬프트 출력 형태를 구조화된 JSON으로 설계:

```json
{
  "one_liner": "을지로 골목의 살아있는 역사, 단골만 아는 그 맛",
  "good": ["단골이 많은 찐맛집", "사장님이 친절함"],
  "bad": ["웨이팅이 길다", "예약 불가"],
  "tags": ["현금만가능", "웨이팅있음", "주차불가", "혼밥가능"],
  "representative_menu": ["냉면", "만두", "편육"],
  "nopo_score": 8.4,
  "sub_scores": {
    "history": 8.5,
    "loyalty": 8.2,
    "consistency": 8.5
  }
}
```

UI 표시 순서:

1. 한줄 소개 (`one_liner`)
2. 태그 뱃지 row (`tags`)
3. 좋아요 / 아쉬워요 2단 카드 (`good` / `bad`)
4. 대표 메뉴 텍스트 (`representative_menu`) — 사용자 직접 입력 기반
5. 노포 지수 + 세부 점수 (`nopo_score` / `sub_scores`)
6. 분석 출처: "네이버 블로그 리뷰 N건 분석 기반"

> **메뉴/이미지 자동 수집 없음**: 대표 메뉴는 사용자가 직접 입력. 이미지 자동 수집 및 이미지 기반 노포 판별 기능 미포함.

### 3. 자연어 의미 검색 (RAG)

- 입력 예시: "비 오는 날 어울리는 허름한 종로 술집"
- 검색어를 OpenAI 임베딩으로 변환
- pgvector 코사인 유사도 검색으로 관련 식당 반환
- 결과에 검색 매칭 이유 텍스트 표시

### 4. 사용자 제보

- 미등록 노포 제보 폼
- 관리자 승인 후 서비스 반영

---

## 노포 데이터 수집 파이프라인

```
[Step 1] 공공데이터포털
  - 출처: data.go.kr > 일반음식점 인허가 정보
  - 필터: 영업개시일 기준 20년 이상 + 폐업 아닌 상태
  - 산출물: { name, address, opened_at, category }

        ↓

[Step 2] 카카오 Local API — 좌표·상세 정보 보강 + 매칭 로직

  [2-1] 자동 매핑 시도
    - 공공데이터 상호명 + 주소로 카카오 검색
    - 검색 결과 1순위 자동 매핑
    - 카카오 카테고리로 공공데이터 카테고리 덮어쓰기 (공공데이터 업태구분명은 부정확한 경우 多)
    - 산출물: lat/lng, 전화번호, 영업중 여부, 카카오 카테고리

  [2-2] 매칭 신뢰도 검증
    - 카카오 결과 상호명과 공공데이터 상호명 유사도 계산
      (예: "을지면옥" vs "을지면옥 본점" → 유사도 높음 → 자동 매핑)
    - 유사도 기준 (예: 70% 이상 → 자동 매핑, 미만 → 실패 처리)

  [2-3] 매칭 실패 처리
    - 검색 결과 없음 → pipeline_match_failures 테이블에 reason: 'no_result' 로 저장
    - 유사도 기준 미달 → reason: 'low_confidence' 로 저장
    - 후보 여러 개로 판단 불가 → reason: 'multiple_candidates' 로 저장
    - 실패 항목은 파이프라인에서 스킵, 나중에 수동 검토 or 사용자 제보로 보완

  산출물: { lat, lng, phone, category, kakao_place_id, match_confidence }

  [2-4] 데이터 품질 이슈 — 전체 데이터 적재 후 처리 예정
    - 프랜차이즈 혼입: 20년 이상 조건을 통과한 프랜차이즈 체인(컴포즈커피 등)이 포함될 수 있음
      → 파이프라인 단계 키워드 필터는 미적용
      → Phase 3 AI 노포 지수 산출 시 자연 필터링 (단골/역사 관련 리뷰 없음 → 낮은 점수)
      → 프론트에서 일정 점수 이하 노출 제한으로 최종 처리
    - 좌표 오매핑: 동명 식당이 타 지역에 매핑되는 경우 발생
      → 2-2 매칭 신뢰도 검증 로직(미구현) 적용 시 개선 예정

        ↓

[Step 3] 네이버 검색 API (블로그)
  - 식당명으로 블로그 포스팅 검색 (최대 20건)
  - 리뷰 텍스트 파싱 및 저장
  - 산출물: [{ content, date, url }]

        ↓

[Step 4] FastAPI + LangChain
  - 수집된 리뷰 → LLM으로 요약 및 노포 지수 산출 (0~10)
  - 리뷰 전체 텍스트 → OpenAI 임베딩 생성
  - pgvector에 임베딩 저장
  - 산출물: { summary, nopo_score, embedding }

[매칭 로직 포트폴리오 포인트]
  - 문자열 유사도 알고리즘 적용 (Python difflib 또는 rapidfuzz 라이브러리)
  - 매칭 실패율 모니터링 → 파이프라인 품질 지표로 활용
  - 면접 키워드: "데이터 정합성", "파이프라인 신뢰도", "예외 처리 전략"
```

---

## API 명세

### Next.js Server Actions

```typescript
// 지도 뷰포트 기준 식당 목록 조회
getRestaurantsByBounds(bounds: MapBounds): Promise<Restaurant[]>

// 식당 상세 조회
getRestaurantById(id: string): Promise<RestaurantDetail>

// 리뷰 등록
createReview(restaurantId: string, data: ReviewInput): Promise<Review>

// 자연어 검색 (FastAPI 호출)
searchByNaturalLanguage(query: string): Promise<Restaurant[]>
```

### FastAPI (AI 서버)

```
POST /api/summary
  Body: { restaurant_id: string, reviews: string[] }
  Response: { summary: string, nopo_score: number }

POST /api/search
  Body: { query: string, limit?: number }
  Response: { results: RestaurantMatch[] }

POST /api/pipeline/run
  Body: { target: "all" | "new" }
  Response: { processed: number, status: string }
```

---

## 개발 로드맵

### Phase 1 — 환경 설정 & 데이터 파이프라인

- [x] 프로젝트 폴더 구조 초기 세팅 (web/, ai-server/, scripts/)
- [x] Next.js 16 + TypeScript Strict 세팅
- [x] FastAPI 기본 보일러플레이트
- [x] Docker Compose (PostgreSQL + pgvector + PostGIS)
- [x] 공공데이터 수집 스크립트 작성
- [x] 카카오 API 좌표 보강 스크립트 작성
- [x] 초기 데이터 seed 완료

### Phase 2 — MVP (지도 + CRUD)

- [ ] 카카오맵 SDK 연동 (마커, 클러스터링, 인포윈도우)
- [ ] 식당 목록 / 상세 페이지 구현
- [ ] 사용자 리뷰 CRUD
- [ ] shadcn/ui 기반 디자인 시스템 구축
- [ ] TanStack Query 세팅 및 캐싱 전략 적용
- [ ] 반응형 레이아웃 (모바일 우선)

### Phase 3 — AI 기본 연동

- [ ] 네이버 블로그 API 리뷰 수집 스크립트
- [ ] FastAPI 서버 Next.js 연결
- [ ] LangChain LLM 리뷰 요약 API 구현
- [ ] 노포 지수 산출 로직
- [ ] 스트리밍 UI 구현 (타이핑 효과)

### Phase 4 — RAG 고도화

- [ ] OpenAI 임베딩 생성 및 pgvector 저장
- [ ] 자연어 의미 검색 API 구현
- [ ] 검색 결과 UI 및 매칭 이유 표시
- [ ] 노포 지수 시각화 컴포넌트

### Phase 5 — 배포 & 문서화

- [ ] Vercel 배포 (Next.js)
- [ ] Render / AWS 배포 (FastAPI)
- [ ] GitHub Actions CI/CD 파이프라인
- [ ] README 작성 (AI 협업 기록 포함)
- [ ] 포트폴리오용 데모 데이터 정리

---

## 역할 분담

### 수빈 (Backend / AI)

- 데이터 파이프라인 전체 (공공데이터 → 카카오 → 네이버 → LLM)
- Next.js Server Actions 비즈니스 로직 및 DB 설계
- FastAPI AI 서버 (LangChain, 리뷰 요약, RAG)
- PostgreSQL 스키마 설계 (PostGIS + pgvector)
- Drizzle ORM 설정 및 쿼리 작성
- CI/CD 및 배포 인프라

### 주하 (Frontend / UX)

- shadcn/ui + Tailwind CSS 디자인 시스템
- 카카오맵 SDK 연동 및 지도 인터랙션
- AI 스트리밍 응답 UI (타이핑 효과, 노포 지수 시각화)
- TanStack Query 상태 관리
- 반응형 레이아웃 및 크로스브라우저 대응
- TypeScript 프론트엔드 타입 정의

---

## 환경 변수

```env
# .env.local (Next.js)
DATABASE_URL=postgresql://user:password@localhost:5433/nopo
KAKAO_API_KEY=
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
AI_SERVER_URL=http://localhost:8000

# .env (FastAPI)
OPENAI_API_KEY=
DATABASE_URL=postgresql://user:password@localhost:5433/nopo
```

---

## 참고 링크

- 공공데이터포털 일반음식점 인허가: https://www.data.go.kr
- 카카오 Local API 문서: https://developers.kakao.com/docs/latest/ko/local/dev-guide
- 네이버 검색 API 문서: https://developers.naver.com/docs/serviceapi/search/blog/blog.md
- pgvector GitHub: https://github.com/pgvector/pgvector
- shadcn/ui 문서: https://ui.shadcn.com

---

## 🏃‍♂️ 병렬(Agile) 개발 방식 가이드 (프론트/백엔드 협업용)

**백엔드(수빈)와 프론트엔드(주하)의 작업 병목(무한 대기)을 막기 위한 필수 협업 전략입니다.**
1. **임시 Seed 데이터부터 넣기**: `web/scripts/seed.ts`를 통해 가짜/임시 노포 2~3개를 먼저 DB에 빠르게 꽂습니다.
2. **Server Actions (API) 연동 우선**: 주하님이 화면 구성 요소에서 바로 호출할 징검다리 함수(`web/actions/restaurant.ts` 등)를 먼저 짜줍니다. 프론트는 이 함수를 바탕으로 바로 즉시 UI/디자인 작업을 시작합니다.
3. **뒷단에서 무거운 본작업(파이프라인) 비동기 진행**: 화면을 그리는 동안, 수빈님은 마음 편히 **[전국구 대용량 CSV 수동 다운로드 + 파이썬 필터링 + 카카오/네이버 API 보강 + AI 분석]** 등 방대하고 무거운 진짜 데이터 파이프라인 수집 작업을 독립적이고 천천히 완성해 나갑니다.
