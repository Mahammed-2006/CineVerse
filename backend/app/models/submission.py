from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import List, Literal, Optional
from bson import ObjectId


class AIReview(BaseModel):
    score: int = Field(ge=0, le=100)
    rank_label: Literal["Beginner", "Intermediate", "Advanced", "Expert"]
    strengths: List[str] = []
    weaknesses: List[str] = []
    improvement_tips: List[str] = []
    complexity_notes: str = ""
    category_scores: Optional[dict] = Field(default_factory=dict)
    time_complexity: Optional[str] = ""
    space_complexity: Optional[str] = ""
    refactored_code: Optional[str] = ""
    reviewed_at: datetime = Field(default_factory=datetime.utcnow)


class Submission(Document):
    user_id: ObjectId
    language: str
    code_text: str
    source: Literal["daily_challenge", "free_submission"] = "free_submission"
    submitted_at: datetime = Field(default_factory=datetime.utcnow)
    ai_review: Optional[AIReview] = None
    
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    class Settings:
        collection_name = "submissions"
