from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from bson import ObjectId
from app.models.problem import Problem, ProblemLibrary
from app.routes.auth import get_current_user
from app.models.user import User

router = APIRouter()


class ProblemCreate(BaseModel):
    title: str
    title_slug: str
    difficulty: str
    category: str
    tags: List[str] = []
    function_name: str
    parameters: List[Dict[str, Any]]
    return_type: str
    description: str
    examples: List[Dict[str, Any]] = []
    constraints: List[str] = []
    input_format: Optional[str] = None
    output_format: Optional[str] = None
    explanation: Optional[str] = None
    test_cases: List[Dict[str, Any]] = []
    starter_code: List[Dict[str, str]] = []
    time_limit: int = 2000
    memory_limit: int = 256
    order: int = 0


class ProblemUpdate(BaseModel):
    title: Optional[str] = None
    difficulty: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    description: Optional[str] = None
    examples: Optional[List[Dict[str, Any]]] = None
    constraints: Optional[List[str]] = None
    is_active: Optional[bool] = None


@router.get("/")
async def get_problems(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    tags: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user)
):
    """Get list of problems with filtering and pagination"""
    query = {"is_active": True}
    
    if category:
        query["category"] = category
    if difficulty:
        query["difficulty"] = difficulty
    if tags:
        query["tags"] = {"$in": tags.split(",")}
    
    skip = (page - 1) * page_size
    problems = await Problem.find(query).sort("order").skip(skip).limit(page_size).to_list()
    total = await Problem.find(query).count()
    
    return ProblemLibrary(
        problems=[{
            "id": str(p.id),
            "title": p.title,
            "title_slug": p.title_slug,
            "difficulty": p.difficulty,
            "category": p.category,
            "tags": p.tags,
            "acceptance_rate": p.acceptance_rate
        } for p in problems],
        total=total,
        page=page,
        page_size=page_size
    )


@router.get("/{title_slug}")
async def get_problem_by_slug(title_slug: str, current_user: User = Depends(get_current_user)):
    """Get a single problem by title slug"""
    problem = await Problem.find_one(Problem.title_slug == title_slug)
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    # Return only visible test cases (not hidden ones)
    visible_test_cases = [
        {
            "input": tc.input,
            "expected_output": tc.expected_output,
            "explanation": tc.explanation
        }
        for tc in problem.test_cases if not tc.is_hidden
    ]
    
    return {
        "id": str(problem.id),
        "title": problem.title,
        "title_slug": problem.title_slug,
        "difficulty": problem.difficulty,
        "category": problem.category,
        "tags": problem.tags,
        "function_name": problem.function_name,
        "parameters": problem.parameters,
        "return_type": problem.return_type,
        "description": problem.description,
        "examples": problem.examples,
        "constraints": problem.constraints,
        "input_format": problem.input_format,
        "output_format": problem.output_format,
        "explanation": problem.explanation,
        "test_cases": visible_test_cases,
        "starter_code": problem.starter_code,
        "time_limit": problem.time_limit,
        "memory_limit": problem.memory_limit,
        "acceptance_rate": problem.acceptance_rate
    }


@router.post("/", status_code=201)
async def create_problem(problem_data: ProblemCreate, current_user: User = Depends(get_current_user)):
    """Create a new problem (admin only)"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Check if title_slug already exists
    existing = await Problem.find_one(Problem.title_slug == problem_data.title_slug)
    if existing:
        raise HTTPException(status_code=400, detail="Problem with this title_slug already exists")
    
    problem = Problem(**problem_data.dict())
    await problem.save()
    
    return {"id": str(problem.id), "message": "Problem created successfully"}


@router.put("/{problem_id}")
async def update_problem(
    problem_id: str,
    problem_data: ProblemUpdate,
    current_user: User = Depends(get_current_user)
):
    """Update a problem (admin only)"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    problem = await Problem.get(ObjectId(problem_id))
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    update_data = problem_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(problem, field, value)
    
    problem.updated_at = datetime.utcnow()
    await problem.save()
    
    return {"message": "Problem updated successfully"}


@router.delete("/{problem_id}")
async def delete_problem(problem_id: str, current_user: User = Depends(get_current_user)):
    """Delete a problem (admin only)"""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    problem = await Problem.get(ObjectId(problem_id))
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    await problem.delete()
    return {"message": "Problem deleted successfully"}


@router.get("/categories/list")
async def get_categories(current_user: User = Depends(get_current_user)):
    """Get list of all problem categories"""
    categories = await Problem.distinct("category", {"is_active": True})
    return {"categories": sorted(categories)}


@router.get("/tags/list")
async def get_tags(current_user: User = Depends(get_current_user)):
    """Get list of all problem tags"""
    tags = await Problem.distinct("tags", {"is_active": True})
    return {"tags": sorted(set(tags))}
