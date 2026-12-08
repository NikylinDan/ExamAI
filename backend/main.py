"""Точка входа FastAPI-приложения «ЭкзаменИИ»."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path

from api import auth, subjects, exam, results
from services.storage import init_storage

app = FastAPI(title="ЭкзаменИИ", version="1.0.0-MVP")

# CORS для локальной разработки
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роутеры (FR-1..FR-9)
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(subjects.router, prefix="/api/subjects", tags=["subjects"])
app.include_router(exam.router, prefix="/api/exam", tags=["exam"])
app.include_router(results.router, prefix="/api/results", tags=["results"])

# Раздача frontend
FRONTEND = Path(__file__).parent.parent / "frontend"
app.mount("/css", StaticFiles(directory=FRONTEND / "css"), name="css")
app.mount("/js", StaticFiles(directory=FRONTEND / "js"), name="js")

@app.get("/")
async def root():
    return FileResponse(FRONTEND / "index.html")

@app.get("/{path:path}")
async def static_files(path: str):
    file = FRONTEND / path
    if file.exists():
        return FileResponse(file)
    return FileResponse(FRONTEND / "index.html")

@app.on_event("startup")
def startup():
    init_storage()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)