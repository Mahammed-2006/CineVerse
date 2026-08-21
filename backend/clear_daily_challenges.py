"""
Clear existing daily challenges to force regeneration with new structure
"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '.')))

from app.services.problem_seeder import seed_problems
from app.core.database import connect_to_mongo, close_mongo_connection
from app.models.daily_challenge import DailyChallenge


async def main():
    print("Connecting to database...")
    await connect_to_mongo()
    
    print("Deleting existing daily challenges...")
    result = await DailyChallenge.delete_all()
    print(f"Deleted {result.deleted_count} daily challenges")
    
    print("Done!")
    await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())
