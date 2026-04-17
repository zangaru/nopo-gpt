"use server";

import { db } from "@/lib/db";
import { reviews } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export type ActionResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

// 리뷰 등록 시 프론트가 넘기는 입력 타입
export type CreateReviewInput = {
  restaurantId: string;
  userId?: string;
  content: string;
  rating?: number;
};

// 리뷰 수정 시 사용하는 입력 타입
export type UpdateReviewInput = {
  reviewId: string;
  content: string;
  rating?: number;
};

// 프론트에 내려주는 리뷰 응답 타입
export type ReviewItem = {
  id: string;
  restaurantId: string;
  userId: string | null;
  source: string | null;
  content: string;
  rating: number | null;
  createdAt: string | null;
};

type ReviewRow = {
  id: string;
  restaurantId: string;
  userId: string | null;
  source: string | null;
  content: string;
  rating: number | null;
  createdAt: Date | string | null;
};

function normalizeReview(row: ReviewRow): ReviewItem {
  return {
    ...row,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : row.createdAt === null
          ? null
          : row.createdAt,
    rating: row.rating === null ? null : Number(row.rating),
  };
}

/** 사용자 리뷰 작성 */
export async function createReview(input: CreateReviewInput): Promise<ActionResult<ReviewItem>> {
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

    return { success: true, data: normalizeReview(newReview[0] as unknown as ReviewRow) };
  } catch (error) {
    console.error("createReview error:", error);
    return { success: false, error: "리뷰 저장에 실패했습니다." };
  }
}

/** 특정 식당의 리뷰 목록 조회 (최신순) */
export async function getReviewsByRestaurantId(
  restaurantId: string
): Promise<ActionResult<ReviewItem[]>> {
  try {
    const data = await db
      .select({
        id: reviews.id,
        restaurantId: reviews.restaurantId,
        userId: reviews.userId,
        source: reviews.source,
        content: reviews.content,
        rating: reviews.rating,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.restaurantId, restaurantId))
      .orderBy(desc(reviews.createdAt));

    return { success: true, data: data.map((row) => normalizeReview(row as ReviewRow)) };
  } catch (error) {
    console.error("getReviewsByRestaurantId error:", error);
    return { success: false, error: "리뷰 목록을 불러오는데 실패했습니다." };
  }
}

/** 사용자 리뷰 수정 */
export async function updateReview(input: UpdateReviewInput): Promise<ActionResult<ReviewItem>> {
  if (!input.content || input.content.trim().length === 0) {
    return { success: false, error: "리뷰 내용을 입력해주세요." };
  }

  if (input.rating !== undefined && (input.rating < 1 || input.rating > 5)) {
    return { success: false, error: "별점은 1~5 사이여야 합니다." };
  }

  try {
    const updatedReview = await db
      .update(reviews)
      .set({
        content: input.content.trim(),
        rating: input.rating,
      })
      .where(eq(reviews.id, input.reviewId))
      .returning({
        id: reviews.id,
        restaurantId: reviews.restaurantId,
        userId: reviews.userId,
        source: reviews.source,
        content: reviews.content,
        rating: reviews.rating,
        createdAt: reviews.createdAt,
      });

    if (updatedReview.length === 0) {
      return { success: false, error: "리뷰를 찾을 수 없습니다." };
    }

    return { success: true, data: normalizeReview(updatedReview[0] as unknown as ReviewRow) };
  } catch (error) {
    console.error("updateReview error:", error);
    return { success: false, error: "리뷰 수정에 실패했습니다." };
  }
}

/** 사용자 리뷰 삭제 */
export async function deleteReview(reviewId: string): Promise<ActionResult<{ deleted: boolean }>> {
  if (!reviewId.trim()) {
    return { success: false, error: "리뷰 ID가 필요합니다." };
  }

  try {
    const deletedReview = await db
      .delete(reviews)
      .where(eq(reviews.id, reviewId))
      .returning({ id: reviews.id });

    if (deletedReview.length === 0) {
      return { success: false, error: "리뷰를 찾을 수 없습니다." };
    }

    return { success: true, data: { deleted: true } };
  } catch (error) {
    console.error("deleteReview error:", error);
    return { success: false, error: "리뷰 삭제에 실패했습니다." };
  }
}
