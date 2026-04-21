import {
  pgTable,
  uuid,
  varchar,
  text,
  decimal,
  date,
  boolean,
  smallint,
  timestamp,
  index,
  customType,
  jsonb
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// pgvector 1536차원 벡터 타입
const vector = customType<{ data: number[] }>({
  dataType() {
    return "vector(1536)";
  },
});

// PostGIS Point 좌표 타입
const geometry = customType<{ data: string }>({
  dataType() {
    return "geometry(Point, 4326)";
  },
});

// 사용자 테이블
export const users = pgTable("users", {
  /** 사용자 고유 식별자 */
  id: uuid("id").primaryKey().defaultRandom(),
  /** 로그인 이메일 (유니크) */
  email: varchar("email", { length: 255 }).unique().notNull(),
  /** 서비스 내 표시 이름 */
  nickname: varchar("nickname", { length: 50 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 식당 기본 정보 테이블
export const restaurants = pgTable(
  "restaurants",
  {
    /** 식당 고유 식별자 */
    id: uuid("id").primaryKey().defaultRandom(),
    /** 공공데이터 / 카카오 기준 사업장명 */
    name: varchar("name", { length: 100 }).notNull(),
    /** 카카오 API 기준 도로명 주소 */
    address: varchar("address", { length: 255 }).notNull(),
    /** 공공데이터 업태구분명 (한식, 분식, 중식 등) */
    category: varchar("category", { length: 50 }),
    /** 공공데이터 전화번호 (원본 문자열 그대로 저장) */
    phone: varchar("phone", { length: 20 }),
    /** 카카오 API 위도 */
    lat: decimal("lat", { precision: 10, scale: 8 }).notNull(),
    /** 카카오 API 경도 */
    lng: decimal("lng", { precision: 11, scale: 8 }).notNull(),
    /** 공공데이터 인허가일자 (노포 기준 산정에 사용) */
    openedAt: date("opened_at"),
    /** AI가 산출한 노포 지수 0~10점 */
    nopoScore: decimal("nopo_score", { precision: 3, scale: 1 }),
    /** AI가 생성한 한 줄 소개 */
    summary: text("summary"),
    /** 관리자 수동 검수 완료 여부 */
    isVerified: boolean("is_verified").default(false),
    /** PostGIS Point — 반경/공간 쿼리용 (lat/lng와 별도로 관리) */
    location: geometry("location"),
    /** OpenAI text-embedding-3-small 1536차원 — 자연어 검색용 */
    embedding: vector("embedding"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => ({
    locationIdx: index("idx_restaurants_location").using("gist", table.location),
  })
);

// 리뷰 테이블
export const reviews = pgTable("reviews", {
  /** 리뷰 고유 식별자 */
  id: uuid("id").primaryKey().defaultRandom(),
  /** 리뷰 대상 식당 */
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  /** 작성자 — 네이버 블로그 수집 리뷰는 null */
  userId: uuid("user_id").references(() => users.id),
  /** 리뷰 출처: 'user' | 'naver_blog' */
  source: varchar("source", { length: 20 }).default("user"),
  /** 리뷰 본문 */
  content: text("content").notNull(),
  /** 별점 1~5 — 사용자 직접 작성 리뷰에만 존재 */
  rating: smallint("rating"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 매칭 실패 로그 테이블
export const pipelineMatchFailures = pgTable("pipeline_match_failures", {
  /** 실패 로그 고유 식별자 */
  id: uuid("id").primaryKey().defaultRandom(),
  /** 공공데이터 원본 사업장명 */
  publicName: varchar("public_name", { length: 100 }).notNull(),
  /** 공공데이터 원본 주소 */
  publicAddress: varchar("public_address", { length: 255 }).notNull(),
  /** 카카오 검색 결과 원본 JSON (수동 검토용) */
  kakaoResults: jsonb("kakao_results"),
  /** 실패 사유: 'no_result' | 'low_confidence' | 'multiple_candidates' */
  reason: varchar("reason", { length: 50 }),
  /** 처리 상태: 'pending' | 'resolved' | 'skipped' */
  status: varchar("status", { length: 20 }).default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// ============================================================
// Relations (Drizzle with 쿼리용 관계 설정)
// ============================================================

// restaurants -> reviews (1:N)
export const restaurantsRelations = relations(restaurants, ({ many }) => ({
  reviews: many(reviews),
}));

// reviews -> restaurants (N:1)
export const reviewsRelations = relations(reviews, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [reviews.restaurantId],
    references: [restaurants.id],
  }),
}));
