"use server";

import { db } from "@/lib/db";
import { reviews } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export type CreateReviewInput = {
  restaurantId: string;
  userId?: string;
  content: string;
  rating?: number;
};

/** 사용자 리뷰 작성 */
export async function createReview(input: CreateReviewInput) {
  if (!input.content || input.content.trim().length === 0) {
    return { success: false, error: "리뷰 내용을 입력해주세요." };
  }

  if (input.rating !== undefined && (input.rating < 1 || input.rating > 5)) {
    return { success: false, error: "별점은 1~5 사이여야 합니다." };
  }

  try {
    const newReview = await db.insert(reviews).values({
      restaurantId: input.restaurantId,
      userId: input.userId,
      content: input.content.trim(),
      rating: input.rating,
      source: "user",
    }).returning();

    return { success: true, data: newReview[0] };
  } catch (error) {
    console.error("createReview error:", error);
    return { success: false, error: "리뷰 저장에 실패했습니다." };
  }
}

/** 특정 식당의 리뷰 목록 조회 (최신순) */
export async function getReviewsByRestaurantId(restaurantId: string) {
  try {
    const data = await db
      .select()
      .from(reviews)
      .where(eq(reviews.restaurantId, restaurantId))
      .orderBy(desc(reviews.createdAt));

    return { success: true, data };
  } catch (error) {
    console.error("getReviewsByRestaurantId error:", error);
    return { success: false, error: "리뷰 목록을 불러오는데 실패했습니다." };
  }
}
