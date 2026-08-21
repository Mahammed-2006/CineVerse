from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Literal


class User(Document):
    name: str
    email: str = Field(unique=True)
    password_hash: str
    role: Literal["user", "admin"] = "user"
    primary_language: str = ""
    current_level: Literal["beginner", "intermediate", "advanced", "expert"] = "beginner"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    class Settings:
        collection_name = "users"
