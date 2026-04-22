from fastapi import APIRouter, HTTPException
from app.models.summary import SummaryRequest, SummaryResponse
from app.services.llm import analyze_reviews
from app.core.database import fetch_reviews, save_summary

router = APIRouter()


@router.post("", response_model=SummaryResponse)
def create_summary(req: SummaryRequest):
    """
    리뷰를 LLM으로 분석해 노포 지수와 요약을 생성합니다.
    reviews 필드가 비어있으면 DB에서 직접 조회합니다.
    """
    reviews = req.reviews or fetch_reviews(req.restaurant_id)

    if not reviews:
        raise HTTPException(status_code=404, detail="리뷰 데이터가 없습니다.")

    result = analyze_reviews(reviews)
    save_summary(req.restaurant_id, result.model_dump())
    return result
