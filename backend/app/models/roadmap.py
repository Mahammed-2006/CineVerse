from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import List
from bson import ObjectId


class Milestone(BaseModel):
    topic: str
    description: str
    estimated_days: int = Field(ge=1)
    practice_suggestion: str
    completed: bool = False


class Roadmap(Document):
    user_id: ObjectId
    language: str
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    current_step: int = 0
    milestones: List[Milestone] = []
    
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    class Settings:
        collection_name = "roadmaps"
