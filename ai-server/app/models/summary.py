from pydantic import BaseModel


class SummaryRequest(BaseModel):
    restaurant_id: str
    reviews: list[str]


class SubScores(BaseModel):
    history: float
    loyalty: float
    consistency: float


class SummaryResponse(BaseModel):
    one_liner: str
    good: list[str]
    bad: list[str]
    tags: list[str]
    representative_menu: list[str]
    nopo_score: float
    sub_scores: SubScores
