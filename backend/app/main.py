from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import Base, engine
from app.models import user, exam  # noqa — modeller import edilmeli
from app.api import auth, exams

# Tabloları oluştur
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ExamAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(exams.router)

@app.get("/")
def root():
    return {"message": "ExamAI API çalışıyor", "docs": "/docs"}
