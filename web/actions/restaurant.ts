"use server";

import { db } from "@/lib/db";
import { restaurants, reviews } from "@/lib/db/schema";
import { and, between, desc, eq } from "drizzle-orm";

// 지도 뷰포트 영역을 표현하는 타입
// 카카오맵에서 getBounds()로 받아오는 값과 동일한 구조
export type MapBounds = {
  swLat: number; // 남서쪽 위도 (최솟값)
  swLng: number; // 남서쪽 경도 (최솟값)
  neLat: number; // 북동쪽 위도 (최댓값)
  neLng: number; // 북동쪽 경도 (최댓값)
};

// 지도 목록 화면에서 바로 쓰는 식당 요약 응답 타입
export type RestaurantSummary = {
  id: string;
  name: string;
  address: string;
  category: string | null;
  lat: number;
  lng: number;
  nopoScore: number | null;
  summary: string | null;
  openedAt: string | null;
};

// 상세 화면 안에서 쓰는 개별 리뷰 응답 타입
export type RestaurantReviewItem = {
  id: string;
  restaurantId: string;
  userId: string | null;
  source: string | null;
  content: string;
  rating: number | null;
  createdAt: string | null;
};

// 상세 화면 전체 응답 타입
export type RestaurantDetail = RestaurantSummary & {
  phone: string | null;
  isVerified: boolean | null;
  createdAt: string | null;
  updatedAt: string | null;
  reviews: RestaurantReviewItem[];
};

// 성공/실패를 공통으로 감싸는 서버 액션 공통 응답 형태
export type ActionResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

type RestaurantSummaryRow = {
  id: string;
  name: string;
  address: string;
  category: string | null;
  lat: string;
  lng: string;
  nopoScore: string | null;
  summary: string | null;
  openedAt: Date | string | null;
};

type RestaurantDetailRow = RestaurantSummaryRow & {
  phone: string | null;
  isVerified: boolean | null;
  createdAt: Date | string | null;
  updatedAt: Date | string | null;
  reviews: Array<{
    id: string;
    restaurantId: string;
    userId: string | null;
    source: string | null;
    content: string;
    rating: number | null;
    createdAt: Date | string | null;
  }>;
};

function normalizeDateValue(value: Date | string | null): string | null {
  if (value === null) {
    return null;
  }

  return value instanceof Date ? value.toISOString() : value;
}

function normalizeRestaurantSummary(restaurant: RestaurantSummaryRow): RestaurantSummary {
  return {
    ...restaurant,
    lat: Number(restaurant.lat),
    lng: Number(restaurant.lng),
    nopoScore: restaurant.nopoScore === null ? null : Number(restaurant.nopoScore),
    openedAt: normalizeDateValue(restaurant.openedAt),
  };
}

function normalizeRestaurantReview(review: RestaurantDetailRow["reviews"][number]): RestaurantReviewItem {
  return {
    ...review,
    rating: review.rating === null ? null : Number(review.rating),
    createdAt: normalizeDateValue(review.createdAt),
  };
}

function normalizeRestaurantDetail(restaurant: RestaurantDetailRow): RestaurantDetail {
  return {
    ...normalizeRestaurantSummary(restaurant),
    phone: restaurant.phone,
    isVerified: restaurant.isVerified,
    createdAt: normalizeDateValue(restaurant.createdAt),
    updatedAt: normalizeDateValue(restaurant.updatedAt),
    reviews: restaurant.reviews.map(normalizeRestaurantReview),
  };
}

/**
 * 지도 뷰포트 내 식당 목록 조회 (마커 표시용)
 *
 * [주하(프론트엔드)님께]
 * 카카오맵에서 지도 이동/줌 이벤트 발생 시 이 함수를 호출하세요.
 * 현재 보이는 지도 영역 안의 식당만 효율적으로 가져옵니다.
 *
 * 사용 예시:
 *   const bounds = map.getBounds();
 *   const result = await getRestaurantsByBounds({
 *     swLat: bounds.getSouthWest().getLat(),
 *     swLng: bounds.getSouthWest().getLng(),
 *     neLat: bounds.getNorthEast().getLat(),
 *     neLng: bounds.getNorthEast().getLng(),
 *   });
 */
export async function getRestaurantsByBounds(
  bounds: MapBounds,
  limit: number = 100
) : Promise<ActionResult<RestaurantSummary[]>> {
  try {
    const data = await db
      .select({
        id: restaurants.id,
        name: restaurants.name,
        address: restaurants.address,
        category: restaurants.category,
        lat: restaurants.lat,
        lng: restaurants.lng,
        nopoScore: restaurants.nopoScore,
        summary: restaurants.summary,
        openedAt: restaurants.openedAt,
      })
      .from(restaurants)
      .where(
        and(
          // 위도: 남서(sw) ~ 북동(ne) 사이
          between(restaurants.lat, String(bounds.swLat), String(bounds.neLat)),
          // 경도: 남서(sw) ~ 북동(ne) 사이
          between(restaurants.lng, String(bounds.swLng), String(bounds.neLng))
        )
      )
      // 노포 지수 높은 순 정렬 (null은 뒤로)
      .orderBy(desc(restaurants.nopoScore))
      .limit(limit);

    return { success: true, data: data.map(normalizeRestaurantSummary) };
  } catch (error) {
    console.error("getRestaurantsByBounds error:", error);
    return { success: false, error: "식당 목록을 불러오는데 실패했습니다." };
  }
}

/**
 * 식당 상세 정보 조회 (리뷰 포함)
 * 상세 페이지에서 사용
 */
export async function getRestaurantById(id: string): Promise<ActionResult<RestaurantDetail>> {
  try {
    const restaurant = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, id),
      // 해당 식당의 리뷰도 함께 가져오기
      with: {
        reviews: {
          orderBy: desc(reviews.createdAt),
          limit: 20,
        },
      },
    });

    if (!restaurant) {
      return { success: false, error: "식당을 찾을 수 없습니다." };
    }

    return { success: true, data: normalizeRestaurantDetail(restaurant as unknown as RestaurantDetailRow) };
  } catch (error) {
    console.error("getRestaurantById error:", error);
    return { success: false, error: "식당 정보를 불러오는데 실패했습니다." };
  }
}

/**
 * 전체 식당 목록 (초기 화면 테스트용 — 실제 서비스에서는 getRestaurantsByBounds 사용 권장)
 */
export async function getAllRestaurants(limit: number = 50): Promise<ActionResult<RestaurantSummary[]>> {
  try {
    const data = await db
      .select({
        id: restaurants.id,
        name: restaurants.name,
        address: restaurants.address,
        category: restaurants.category,
        lat: restaurants.lat,
        lng: restaurants.lng,
        nopoScore: restaurants.nopoScore,
        summary: restaurants.summary,
        openedAt: restaurants.openedAt,
      })
      .from(restaurants)
      .orderBy(desc(restaurants.nopoScore))
      .limit(limit);

    return { success: true, data: data.map(normalizeRestaurantSummary) };
  } catch (error) {
    console.error("getAllRestaurants error:", error);
    return { success: false, error: "식당 데이터를 불러오는데 실패했습니다." };
  }
}
