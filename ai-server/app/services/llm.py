import json
from groq import Groq
from app.core.config import settings
from app.models.summary import SummaryResponse

_client = Groq(api_key=settings.groq_api_key)

_SYSTEM_PROMPT = """당신은 한국의 노포(오래된 식당) 전문 큐레이터입니다.
주어진 블로그 리뷰들을 분석하여 반드시 아래 JSON 형식으로만 응답하세요.
다른 텍스트나 마크다운 코드블록은 절대 포함하지 마세요.

{
  "one_liner": "식당의 노포 감성을 담은 한 줄 소개 (20자 이내)",
  "good": ["장점 1", "장점 2", "장점 3"],
  "bad": ["단점 1", "단점 2"],
  "tags": ["현금만가능", "웨이팅있음"],
  "representative_menu": ["메뉴1", "메뉴2"],
  "nopo_score": 0.0,
  "sub_scores": {
    "history": 0.0,
    "loyalty": 0.0,
    "consistency": 0.0
  }
}

노포 지수 산출 기준 (0~10점):
- history: 오랜 영업 역사, 전통 언급 여부
- loyalty: 단골 고객, 재방문 언급 여부
- consistency: 맛/서비스 일관성, 변하지 않는 메뉴 언급 여부
- nopo_score: 세 점수의 가중 평균 (history 40%, loyalty 30%, consistency 30%)"""


def analyze_reviews(reviews: list[str]) -> SummaryResponse:
    reviews_text = "\n---\n".join(reviews[:20])

    response = _client.chat.completions.create(
        model=settings.model_name,
        messages=[
            {"role": "system", "content": _SYSTEM_PROMPT},
            {"role": "user", "content": f"다음 리뷰들을 분석해주세요:\n\n{reviews_text}"},
        ],
        temperature=0.3,
        response_format={"type": "json_object"},
    )

    data = json.loads(response.choices[0].message.content)
    return SummaryResponse(**data)
