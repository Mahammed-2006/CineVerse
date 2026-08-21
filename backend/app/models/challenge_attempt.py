from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from bson import ObjectId
from typing import Optional, List


class ChallengeAttempt(Document):
    user_id: ObjectId
    challenge_id: ObjectId
    submission_id: ObjectId
    completed: bool = False
    attempted_at: datetime = Field(default_factory=datetime.utcnow)
    test_results: Optional[List[dict]] = None  # Store test case execution results
    all_tests_passed: bool = False  # Whether all test cases passed
    
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    class Settings:
        collection_name = "challenge_attempts"
