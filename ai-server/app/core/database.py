import psycopg2
from app.core.config import settings


def get_connection():
    return psycopg2.connect(settings.database_url)


def fetch_reviews(restaurant_id: str) -> list[str]:
    """식당 ID로 naver_blog 리뷰 텍스트 목록을 조회합니다."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT content FROM reviews WHERE restaurant_id = %s AND source = 'naver_blog'",
        (restaurant_id,),
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [row[0] for row in rows]


def save_summary(restaurant_id: str, summary: dict):
    """LLM 분석 결과를 restaurants 테이블에 저장합니다."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE restaurants
        SET summary = %s, nopo_score = %s, updated_at = now()
        WHERE id = %s
        """,
        (summary["one_liner"], summary["nopo_score"], restaurant_id),
    )
    conn.commit()
    cur.close()
    conn.close()
