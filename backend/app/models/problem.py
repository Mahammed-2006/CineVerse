from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class Parameter(BaseModel):
    """Function parameter definition"""
    name: str
    type: str
    description: Optional[str] = None


class TestCase(BaseModel):
    """Test case definition"""
    input: Dict[str, Any]  # Named parameters for function-based execution
    expected_output: Any
    is_hidden: bool = False  # Hidden test cases for submission only
    explanation: Optional[str] = None


class StarterCode(BaseModel):
    """Language-specific starter code"""
    language: str
    code: str
    file_extension: str


class Problem(Document):
    """Problem model for coding challenges with function-based structure"""
    
    # Basic information
    title: str
    title_slug: str  # URL-friendly identifier
    difficulty: str  # Easy, Medium, Hard
    category: str  # Arrays, Strings, Linked Lists, etc.
    tags: List[str] = []
    
    # Function-based structure
    function_name: str
    parameters: List[Parameter]
    return_type: str
    
    # Problem content
    description: str
    examples: List[Dict[str, Any]] = []
    constraints: List[str] = []
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    explanation: Optional[str] = None
    
    # Test cases
    test_cases: List[TestCase] = []
    
    # Starter code for different languages
    starter_code: List[StarterCode] = []
    
    # Metadata
    time_limit: int = Field(default=2000)  # milliseconds
    memory_limit: int = Field(default=256)  # MB
    acceptance_rate: Optional[float] = None
    total_submissions: int = 0
    accepted_submissions: int = 0
    
    # Ordering
    order: int = Field(default=0)
    is_active: bool = True
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        collection_name = "problems"
        indexes = [
            "title_slug",
            "category",
            "difficulty",
            "is_active",
            "order"
        ]


class ProblemLibrary(BaseModel):
    """Problem library response"""
    problems: List[Dict[str, Any]]
    total: int
    page: int
    page_size: int
