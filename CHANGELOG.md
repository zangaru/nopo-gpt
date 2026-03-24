# CHANGELOG

변경 이력은 날짜 내림차순으로 기록합니다.
스펙 변경 시 PRD.md 업데이트 후 여기에 한 줄 요약을 추가하세요.

---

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
