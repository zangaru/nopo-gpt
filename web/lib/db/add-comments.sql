-- restaurants 테이블 컬럼 주석
COMMENT ON COLUMN restaurants.id IS '식당 고유 식별자';
COMMENT ON COLUMN restaurants.name IS '공공데이터 / 카카오 기준 사업장명';
COMMENT ON COLUMN restaurants.address IS '카카오 API 기준 도로명 주소';
COMMENT ON COLUMN restaurants.category IS '공공데이터 업태구분명 (한식, 분식, 중식 등)';
COMMENT ON COLUMN restaurants.phone IS '공공데이터 전화번호 (원본 문자열 그대로 저장)';
COMMENT ON COLUMN restaurants.lat IS '카카오 API 위도';
COMMENT ON COLUMN restaurants.lng IS '카카오 API 경도';
COMMENT ON COLUMN restaurants.opened_at IS '공공데이터 인허가일자 (노포 기준 산정에 사용)';
COMMENT ON COLUMN restaurants.nopo_score IS 'AI가 산출한 노포 지수 0~10점';
COMMENT ON COLUMN restaurants.summary IS 'AI가 생성한 한 줄 소개';
COMMENT ON COLUMN restaurants.is_verified IS '관리자 수동 검수 완료 여부';
COMMENT ON COLUMN restaurants.location IS 'PostGIS Point — 반경/공간 쿼리용 (lat/lng와 별도로 관리)';
COMMENT ON COLUMN restaurants.embedding IS 'OpenAI text-embedding-3-small 1536차원 — 자연어 검색용';
COMMENT ON COLUMN restaurants.created_at IS '레코드 생성 시각';
COMMENT ON COLUMN restaurants.updated_at IS '레코드 최종 수정 시각';

-- reviews 테이블 컬럼 주석
COMMENT ON COLUMN reviews.id IS '리뷰 고유 식별자';
COMMENT ON COLUMN reviews.restaurant_id IS '리뷰 대상 식당';
COMMENT ON COLUMN reviews.user_id IS '작성자 — 네이버 블로그 수집 리뷰는 null';
COMMENT ON COLUMN reviews.source IS '리뷰 출처: user | naver_blog';
COMMENT ON COLUMN reviews.content IS '리뷰 본문';
COMMENT ON COLUMN reviews.rating IS '별점 1~5 — 사용자 직접 작성 리뷰에만 존재';
COMMENT ON COLUMN reviews.created_at IS '레코드 생성 시각';

-- users 테이블 컬럼 주석
COMMENT ON COLUMN users.id IS '사용자 고유 식별자';
COMMENT ON COLUMN users.email IS '로그인 이메일 (유니크)';
COMMENT ON COLUMN users.nickname IS '서비스 내 표시 이름';
COMMENT ON COLUMN users.created_at IS '레코드 생성 시각';

-- pipeline_match_failures 테이블 컬럼 주석
COMMENT ON COLUMN pipeline_match_failures.id IS '실패 로그 고유 식별자';
COMMENT ON COLUMN pipeline_match_failures.public_name IS '공공데이터 원본 사업장명';
COMMENT ON COLUMN pipeline_match_failures.public_address IS '공공데이터 원본 주소';
COMMENT ON COLUMN pipeline_match_failures.kakao_results IS '카카오 검색 결과 원본 JSON (수동 검토용)';
COMMENT ON COLUMN pipeline_match_failures.reason IS '실패 사유: no_result | low_confidence | multiple_candidates';
COMMENT ON COLUMN pipeline_match_failures.status IS '처리 상태: pending | resolved | skipped';
COMMENT ON COLUMN pipeline_match_failures.created_at IS '레코드 생성 시각';

-- updated_at 자동 갱신 트리거
-- defaultNow()는 INSERT 시에만 동작하므로, UPDATE 시 자동 갱신을 위해 트리거 필요
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_restaurants_updated_at ON restaurants;
CREATE TRIGGER trg_restaurants_updated_at
  BEFORE UPDATE ON restaurants
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
