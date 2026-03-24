# 프로젝트 규칙 (RULES.md)

## 파일 관리 규칙

- PRD.md는 항상 최신 스펙만 유지 (Single Source of Truth)
- 스펙 변경 시 PRD.md 즉시 업데이트
- 변경 이력은 CHANGELOG.md에 날짜 + 한 줄 요약으로 기록
- 버전 파일 따로 만들지 않음 (PRD_v2.md 등 금지)
- api key 등 민감한 정보는 깃에 노출되지 않도록 .gitignore에 추가

## 기술 스택 규칙

- 패키지 매니저: pnpm
- 폴더 구조: 모노레포 아님, 단순 폴더 분리
- 타입: TypeScript strict mode 유지
- 스타일: Tailwind CSS + shadcn/ui만 사용, 인라인 스타일 금지
- DB 마이그레이션: Drizzle ORM으로만 관리, 직접 SQL 수정 금지

## 코드 규칙

- 함수명/변수명: camelCase
- 컴포넌트명: PascalCase
- 파일명: kebab-case
- 주석: 한국어로 작성
- any 타입 사용 금지

## 작업 규칙

- 작업 완료 후 변경된 스펙 있으면 PRD.md 업데이트 먼저
- CHANGELOG.md에 변경사항 한 줄 추가
- 새 패키지 설치 시 이유 설명 후 진행
- 작업 단위 적절할때 마다 한번 끊고, git 커밋 할건지 물어봐줘

## 협업 규칙

- 작업 전 git pull 필수
- PR 머지 전 상대방 확인

## 커밋 메시지 규칙

- feat: 새 기능
- fix: 버그 수정
- chore: 설정, 패키지 등
- docs: 문서 수정
- refactor: 리팩토링
