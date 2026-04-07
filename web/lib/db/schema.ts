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

// pgvector를 위한 커스텀 타입 (1536차원)
const vector = customType<{ data: number[] }>({
  dataType() {
    return "vector(1536)";
  },
});

// PostGIS Point 타입을 위한 커스텀 타입
const geometry = customType<{ data: string }>({
  dataType() {
    return "geometry(Point, 4326)";
  },
});

// 유저 테이블
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  nickname: varchar("nickname", { length: 50 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 식당 테이블
export const restaurants = pgTable(
  "restaurants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 100 }).notNull(),
    address: varchar("address", { length: 255 }).notNull(),
    category: varchar("category", { length: 50 }),
    phone: varchar("phone", { length: 20 }),
    lat: decimal("lat", { precision: 10, scale: 8 }).notNull(),
    lng: decimal("lng", { precision: 11, scale: 8 }).notNull(),
    openedAt: date("opened_at"),
    nopoScore: decimal("nopo_score", { precision: 3, scale: 1 }),
    summary: text("summary"),
    isVerified: boolean("is_verified").default(false),
    location: geometry("location"), // PostGIS Point
    embedding: vector("embedding"), // pgvector
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => ({
    // 인덱스 설정
    locationIdx: index("idx_restaurants_location").using("gist", table.location),
  })
);

// 리뷰 테이블
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  restaurantId: uuid("restaurant_id")
    .references(() => restaurants.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id").references(() => users.id),
  source: varchar("source", { length: 20 }).default("user"), // 'user' | 'naver_blog'
  content: text("content").notNull(),
  rating: smallint("rating"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// 매칭 실패 로그 테이블
export const pipelineMatchFailures = pgTable("pipeline_match_failures", {
  id: uuid("id").primaryKey().defaultRandom(),
  publicName: varchar("public_name", { length: 100 }).notNull(),
  publicAddress: varchar("public_address", { length: 255 }).notNull(),
  kakaoResults: jsonb("kakao_results"),
  reason: varchar("reason", { length: 50 }), // 'no_result' | 'low_confidence' | 'multiple_candidates'
  status: varchar("status", { length: 20 }).default("pending"), // 'pending' | 'resolved' | 'skipped'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

// ============================================================
// Relations (드리즐 with 쿼리를 위한 관계 설정)
// ============================================================

// restaurants → reviews (1:N)
export const restaurantsRelations = relations(restaurants, ({ many }) => ({
  reviews: many(reviews),
}));

// reviews → restaurants (N:1)
export const reviewsRelations = relations(reviews, ({ one }) => ({
  restaurant: one(restaurants, {
    fields: [reviews.restaurantId],
    references: [restaurants.id],
  }),
}));
