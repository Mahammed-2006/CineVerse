from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.core.config import settings
from app.models.user import User
from app.models.submission import Submission
from app.models.roadmap import Roadmap
from app.models.progress_log import ProgressLog
from app.models.daily_challenge import DailyChallenge
from app.models.challenge_attempt import ChallengeAttempt
from app.models.problem import Problem


client: AsyncIOMotorClient = None


async def connect_to_mongo():
    global client
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
        await client.admin.command('ping')
        await init_beanie(
            database=client.get_database(),
            document_models=[
                User,
                Submission,
                Roadmap,
                ProgressLog,
                DailyChallenge,
                ChallengeAttempt,
                Problem
            ]
        )
        print("Connected to MongoDB successfully")
    except Exception as e:
        print(f"Warning: Could not connect to MongoDB: {e}")
        print("Running without database - some features will not work")
        client = None


async def close_mongo_connection():
    global client
    if client:
        client.close()
