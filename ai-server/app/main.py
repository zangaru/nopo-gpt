from fastapi import FastAPI
from app.routers import summary, search

app = FastAPI(title="NoPo-GPT AI Server")

@app.get("/")
def read_root():
    return {"message": "NoPo-GPT AI Server is running"}

# 라우터 연결 (아직 파일이 없으므로 주석 처리하거나 나중에 생성)
# app.include_router(summary.router, prefix="/api/summary", tags=["AI Summary"])
# app.include_router(search.router, prefix="/api/search", tags=["Vector Search"])
