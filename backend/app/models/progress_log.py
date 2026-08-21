from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional
from bson import ObjectId


class ProgressLog(Document):
    user_id: ObjectId
    note: str
    linked_submission_id: Optional[ObjectId] = None
    logged_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    class Settings:
        collection_name = "progress_log"
