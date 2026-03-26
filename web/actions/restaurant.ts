"use server";

import { db } from "@/lib/db";
import { restaurants } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * [주하(프론트엔드)님을 위한 Server Actions]
 * 이 파일 안에 있는 함수들은 클라이언트(화면) 액션에서 직접 호출할 수 있으며,
 * 자동으로 서버 환경에서 안전하게 DB를 찌르고 데이터만 JSON으로 예쁘게 뱉어줍니다!
 */

// 1. 샘플용 전체 식당 목록 가져오기 (초기 화면 테스트용)
export async function getAllRestaurants() {
  try {
    // Drizzle ORM을 이용해 restaurants 테이블의 모든 데이터 가져오기 (Select * from restaurants)
    const data = await db.select().from(restaurants);
    return { success: true, data };
  } catch (error) {
    console.error("❌ 식당 목록 조회 에러:", error);
    return { success: false, error: "식당 데이터를 불러오는데 실패했습니다." };
  }
}

// 2. ID로 특정 식당 상세 정보 가져오기 (상세 페이지용)
export async function getRestaurantById(id: string) {
  try {
    const restaurant = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, id),
    });
    
    if (!restaurant) {
      return { success: false, error: "식당을 찾을 수 없습니다." };
    }
    
    return { success: true, data: restaurant };
  } catch (error) {
    console.error("❌ 식당 상세 조회 에러:", error);
    return { success: false, error: "맛집 정보를 불러오는데 실패했습니다." };
  }
}
