from fastapi import FastAPI
from app.routers import summary

app = FastAPI(title="NoPo-GPT AI Server")


@app.get("/")
def health_check():
    return {"message": "NoPo-GPT AI Server is running"}


app.include_router(summary.router, prefix="/api/summary", tags=["summary"])
