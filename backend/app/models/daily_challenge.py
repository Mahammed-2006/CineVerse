from beanie import Document
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Dict, Any


class Parameter(BaseModel):
    """Function parameter definition"""
    name: str
    type: str
    description: Optional[str] = None


class TestCase(BaseModel):
    """Test case definition"""
    input: Dict[str, Any]  # Named parameters for function-based execution
    expected_output: Any
    is_hidden: bool = False
    explanation: Optional[str] = None


class StarterCode(BaseModel):
    """Language-specific starter code"""
    language: str
    code: str
    file_extension: str


class DailyChallenge(Document):
    language: str
    difficulty: str
    problem_text: str
    date_assigned: datetime = Field(default_factory=datetime.utcnow)
    title_slug: Optional[str] = None
    topic_tags: Optional[List[str]] = None
    test_cases: Optional[List[dict]] = None  # List of test cases with input and expected output
    
    # Function-based structure
    function_name: Optional[str] = None
    parameters: Optional[List[Parameter]] = None
    return_type: Optional[str] = None
    starter_code: Optional[List[StarterCode]] = None
    
    class Settings:
        collection_name = "daily_challenges"
