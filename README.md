# NoPo-GPT — AI 기반 노포 큐레이션 서비스

공공데이터 + 카카오/네이버 API + LLM을 조합하여, AI가 리뷰를 분석하고 진정한 '노포 감성'을 찾아주는 지능형 맛집 가이드

> 작업 시작 순서: [HANDOFF.md](./HANDOFF.md) -> [PRD.md](./PRD.md) -> [RULES.md](./RULES.md)

---

## 🚀 로컬 환경 세팅 (팀원 온보딩 가이드)

### 필수 준비물

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) 설치
- [Node.js 20+](https://nodejs.org/) 및 [pnpm](https://pnpm.io/) 설치
- [Python 3.11+](https://www.python.org/) 설치
- 외부 API 키 발급 (아래 표 참고)

---

### Step 1. 저장소 클론

```bash
git clone https://github.com/{your-repo}/nopo-gpt.git
cd nopo-gpt
```

---

### Step 2. 환경변수 파일 생성

`.env.example`을 복사해서 실제 값을 채워주세요.

**루트 (Python 파이프라인 스크립트용)**
```bash
cp .env.example .env.local
```

**web/ (Next.js용)**
```bash
cp web/.env.example web/.env.local
```

그 다음, 각 파일을 열어 발급받은 API 키를 채워넣으면 됩니다.

#### 발급받아야 할 외부 API 키

| 키 이름 | 발급처 | 메모 |
|--------|--------|------|
| `KAKAO_REST_API_KEY` | [developers.kakao.com](https://developers.kakao.com) | REST API 키 선택 (JavaScript 키 아님) |
| `PUBLIC_DATA_API_KEY` | [data.go.kr](https://www.data.go.kr) | 일반음식점 인허가 정보 API 신청 필요 |
| `NAVER_CLIENT_ID` / `SECRET` | [developers.naver.com](https://developers.naver.com) | 검색 API 사용 신청 |
| `OPENAI_API_KEY` | [platform.openai.com](https://platform.openai.com) | GPT-4o-mini / 임베딩 사용 |

---

### Step 3. 데이터베이스 실행 및 초기 데이터 주입 (Docker)

```bash
docker compose up -d
```

PostgreSQL + PostGIS + pgvector가 **5433 포트**로 실행됩니다.

실행된 후, 초기 데이터 파이프라인 처리가 끝난 **약 25,000개의 맛집 초기 데이터**를 로컬 DB에 주입합니다. (팀원 온보딩용)

```bash
# 주의: 먼저 cvs/nopo_data_dump.sql 파일을 다운받아 해당 경로에 위치시켜야 합니다.
docker exec -i nopo-db psql -U nopo_user -d nopo_db < cvs/nopo_data_dump.sql
```

---

### Step 4. Next.js 프론트엔드 실행

```bash
cd web
pnpm install
pnpm run dev
# → http://localhost:3000
```

---

### Step 5. FastAPI AI 서버 실행

```bash
cd ai-server
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
# → http://localhost:8000
```

---

### Step 6. Python 파이프라인 스크립트 실행 (선택)

```bash
# ai-server의 .venv를 재사용
source ai-server/.venv/bin/activate
python scripts/pipeline/fetch_public_data.py
```

---

## 📁 프로젝트 구조

```
nopo-gpt/
├── web/              # Next.js 15 (App Router)
├── ai-server/        # FastAPI (Python)
├── scripts/pipeline/ # 데이터 수집 파이프라인
├── docker-compose.yml
├── .env.example      # 환경변수 템플릿 (루트 / 파이프라인용)
└── PRD.md            # 전체 스펙 문서
```

---

## 👥 팀

- **수빈** — Backend / AI (데이터 파이프라인, FastAPI, DB 설계)
- **주하** — Frontend / UX (Next.js UI, 카카오맵, 디자인 시스템)
