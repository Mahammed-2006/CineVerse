from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.database import connect_to_mongo, close_mongo_connection
from app.routes import auth, submissions, roadmaps, progress, challenges, admin, problems


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(
    title="CodeMentor AI",
    description="AI-Integrated Code Testing & Mentorship Platform",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(submissions.router, prefix="/api/submissions", tags=["Submissions"])
app.include_router(roadmaps.router, prefix="/api/roadmaps", tags=["Roadmaps"])
app.include_router(progress.router, prefix="/api/progress", tags=["Progress"])
app.include_router(challenges.router, prefix="/api/challenges", tags=["Daily Challenges"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(problems.router, prefix="/api/problems", tags=["Problems"])


@app.get("/")
async def root():
    return {"message": "CodeMentor AI API", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
