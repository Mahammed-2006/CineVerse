from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from bson import ObjectId
from datetime import datetime, timedelta
from app.models.daily_challenge import DailyChallenge
from app.models.challenge_attempt import ChallengeAttempt
from app.models.user import User
from app.models.submission import Submission
from app.services.leetcode_service import get_daily_problem
from app.services.code_executor import run_test_cases
from app.routes.auth import get_current_user

router = APIRouter()


@router.get("/today")
async def get_today_challenge(force_refresh: bool = False, current_user: User = Depends(get_current_user)):
    """Get today's challenge. Use force_refresh=true to delete and re-fetch with clean HTML"""
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = today + timedelta(days=1)
    
    challenge = await DailyChallenge.find_one(
        DailyChallenge.date_assigned >= today,
        DailyChallenge.date_assigned < tomorrow
    )
    
    # Delete existing challenge if force refresh is requested
    if force_refresh and challenge:
        await challenge.delete()
        challenge = None
    
    if not challenge:
        # Fetch daily problem from LeetCode API
        leetcode_problem = await get_daily_problem()
        
        if leetcode_problem:
            challenge = DailyChallenge(
                language="python",  # LeetCode problems are language-agnostic
                difficulty=leetcode_problem["difficulty"],
                problem_text=f"{leetcode_problem['title']}\n\n{leetcode_problem['description']}",
                date_assigned=datetime.utcnow(),
                title_slug=leetcode_problem.get("title_slug", ""),
                topic_tags=leetcode_problem.get("topic_tags", []),
                function_name="solve",
                parameters=[{"name": "input", "type": "str", "description": "Input data"}],
                return_type="str",
                starter_code=[
                    {
                        "language": "python",
                        "code": "def solve(input: str):\n    # Write your solution here\n    result = input\n    print(result)\n    return result",
                        "file_extension": "py"
                    }
                ]
            )
        else:
            # Fallback to AI-generated challenge if API fails
            from app.services.ai_service import generate_daily_challenge
            weak_areas = ["basic syntax"]
            challenge_data = await generate_daily_challenge(
                current_user.primary_language or "python",
                current_user.current_level,
                weak_areas
            )
            
            challenge = DailyChallenge(
                language=current_user.primary_language or "python",
                difficulty=challenge_data["difficulty"],
                problem_text=f"{challenge_data['title']}: {challenge_data['description']}",
                date_assigned=datetime.utcnow(),
                test_cases=challenge_data.get("test_cases", []),
                function_name=challenge_data.get("function_name"),
                parameters=challenge_data.get("parameters"),
                return_type=challenge_data.get("return_type"),
                starter_code=challenge_data.get("starter_code")
            )
        
        await challenge.save()
    
    attempt = await ChallengeAttempt.find_one(
        ChallengeAttempt.user_id == current_user.id,
        ChallengeAttempt.challenge_id == challenge.id
    )
    
    return {
        "id": str(challenge.id),
        "language": challenge.language,
        "difficulty": challenge.difficulty,
        "problem_text": challenge.problem_text,
        "date_assigned": challenge.date_assigned,
        "completed": attempt.completed if attempt else False,
        "title_slug": getattr(challenge, "title_slug", ""),
        "topic_tags": getattr(challenge, "topic_tags", []),
        "test_cases": challenge.test_cases,
        "test_results": attempt.test_results if attempt else None,
        "all_tests_passed": attempt.all_tests_passed if attempt else False,
        "function_name": getattr(challenge, "function_name", ""),
        "parameters": getattr(challenge, "parameters", []),
        "return_type": getattr(challenge, "return_type", ""),
        "starter_code": getattr(challenge, "starter_code", []),
        "title": challenge.problem_text.split(":")[0] if ":" in challenge.problem_text else "Daily Challenge"
    }


class ChallengeSubmit(BaseModel):
    submission_id: str

@router.post("/{challenge_id}/submit")
async def submit_challenge_solution(
    challenge_id: str,
    request: ChallengeSubmit,
    current_user: User = Depends(get_current_user)
):
    challenge = await DailyChallenge.get(ObjectId(challenge_id))
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
    
    submission = await Submission.get(ObjectId(request.submission_id))
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    if submission.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Run test cases if they exist
    test_results = None
    all_tests_passed = False
    
    if challenge.test_cases and len(challenge.test_cases) > 0:
        test_results = await run_test_cases(
            submission.code,
            submission.language,
            challenge.test_cases
        )
        
        # Check if all tests passed
        all_tests_passed = all(result.get("passed", False) for result in test_results)
    
    existing_attempt = await ChallengeAttempt.find_one(
        ChallengeAttempt.user_id == current_user.id,
        ChallengeAttempt.challenge_id == challenge.id
    )
    
    if existing_attempt:
        existing_attempt.completed = all_tests_passed if test_results is not None else True
        existing_attempt.attempted_at = datetime.utcnow()
        existing_attempt.test_results = test_results
        existing_attempt.all_tests_passed = all_tests_passed
        await existing_attempt.save()
    else:
        new_attempt = ChallengeAttempt(
            user_id=current_user.id,
            challenge_id=challenge.id,
            submission_id=submission.id,
            completed=all_tests_passed if test_results is not None else True,
            test_results=test_results,
            all_tests_passed=all_tests_passed
        )
        await new_attempt.save()
    
    return {
        "message": "Challenge submitted successfully",
        "test_results": test_results,
        "all_tests_passed": all_tests_passed,
        "completed": all_tests_passed if test_results is not None else True
    }


@router.get("/streak")
async def get_streak(current_user: User = Depends(get_current_user)):
    attempts = await ChallengeAttempt.find(
        ChallengeAttempt.user_id == current_user.id,
        ChallengeAttempt.completed == True
    ).sort("-attempted_at").to_list()
    
    if not attempts:
        return {"streak": 0}
    
    streak = 0
    current_date = datetime.utcnow().date()
    
    for attempt in attempts:
        attempt_date = attempt.attempted_at.date()
        days_diff = (current_date - attempt_date).days
        
        if days_diff == streak:
            streak += 1
        elif days_diff > streak:
            break
    
    return {"streak": streak}
