from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import create_all_tables
from app.routers import auth, sessions, chat, diagrams

app = FastAPI(title="Auth Starter API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.client_origin] if settings.client_origin else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(sessions.router)
app.include_router(chat.router)
app.include_router(diagrams.router)


@app.on_event("startup")
async def startup_event() -> None:
    create_all_tables()


@app.get("/health")
async def health_check():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=settings.port,
        reload=True,
    )
