"""
Standalone script to seed problems into the database
Run this after the backend server is running
"""
import asyncio
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '.')))

from app.services.problem_seeder import seed_problems
from app.core.database import connect_to_mongo, close_mongo_connection


async def main():
    print("Connecting to database...")
    await connect_to_mongo()
    
    print("Seeding problems...")
    await seed_problems()
    
    print("Closing database connection...")
    await close_mongo_connection()
    
    print("Done!")


if __name__ == "__main__":
    asyncio.run(main())
