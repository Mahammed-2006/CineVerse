from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from bson import ObjectId
from datetime import datetime, timedelta
from app.models.submission import Submission, AIReview
from app.models.user import User
from app.models.progress_log import ProgressLog
from app.models.roadmap import Roadmap
from app.models.daily_challenge import DailyChallenge
from app.services.ai_service import analyze_code, generate_roadmap
from app.services.code_executor import execute_code, run_test_cases
from app.routes.auth import get_current_user

router = APIRouter()


class CodeSubmission(BaseModel):
    language: str
    code_text: str
    source: str = "free_submission"
    problem_statement: Optional[str] = None
    stdin: Optional[str] = ""


@router.post("/submit")
async def submit_code(
    submission: CodeSubmission,
    current_user: User = Depends(get_current_user)
):
    # Execute code first
    execution_result = await execute_code(submission.code_text, submission.language, submission.stdin or "")

    # Run test cases if this is a daily challenge
    test_results = None
    all_tests_passed = False
    if submission.source == "daily_challenge":
        # Get today's challenge to fetch test cases
        today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        tomorrow = today + timedelta(days=1)
        challenge = await DailyChallenge.find_one(
            DailyChallenge.date_assigned >= today,
            DailyChallenge.date_assigned < tomorrow
        )
        if challenge and challenge.test_cases and len(challenge.test_cases) > 0:
            test_results = await run_test_cases(
                submission.code_text,
                submission.language,
                challenge.test_cases
            )
            all_tests_passed = all(result.get("passed", False) for result in test_results)

    # Then analyze with AI
    ai_result = await analyze_code(submission.code_text, submission.language, submission.problem_statement)

    ai_review = AIReview(
        score=ai_result.get("score", 70),
        rank_label=ai_result.get("rank_label", "Intermediate"),
        strengths=ai_result.get("strengths", []),
        weaknesses=ai_result.get("weaknesses", []),
        improvement_tips=ai_result.get("improvement_tips", []),
        complexity_notes=ai_result.get("complexity_notes", ""),
        category_scores=ai_result.get("category_scores", {}),
        time_complexity=ai_result.get("time_complexity", ""),
        space_complexity=ai_result.get("space_complexity", ""),
        refactored_code=ai_result.get("refactored_code", "")
    )

    new_submission = Submission(
        user_id=current_user.id,
        language=submission.language,
        code_text=submission.code_text,
        source=submission.source,
        ai_review=ai_review
    )

    await new_submission.save()

    current_user.current_level = ai_result["rank_label"].lower()
    await current_user.save()

    progress_note = f"Submitted {submission.language} code. Score: {ai_result['score']}. Rank: {ai_result['rank_label']}."
    progress_log = ProgressLog(
        user_id=current_user.id,
        note=progress_note,
        linked_submission_id=new_submission.id
    )
    await progress_log.save()

    if ai_result["rank_label"] == "Beginner":
        existing_roadmap = await Roadmap.find_one(Roadmap.user_id == current_user.id, Roadmap.language == submission.language)
        if not existing_roadmap:
            roadmap_milestones = await generate_roadmap(submission.language, current_user.current_level, ai_result["weaknesses"])
            new_roadmap = Roadmap(
                user_id=current_user.id,
                language=submission.language,
                milestones=roadmap_milestones
            )
            await new_roadmap.save()

    return {
        "submission_id": str(new_submission.id),
        "ai_review": ai_result,
        "execution": execution_result,
        "test_results": test_results,
        "all_tests_passed": all_tests_passed,
        "submitted_at": new_submission.submitted_at
    }


@router.get("/history")
async def get_submission_history(
    current_user: User = Depends(get_current_user)
):
    submissions = await Submission.find(Submission.user_id == current_user.id).sort("-submitted_at").to_list()
    
    result = []
    for sub in submissions:
        result.append({
            "id": str(sub.id),
            "language": sub.language,
            "source": sub.source,
            "submitted_at": sub.submitted_at,
            "ai_review": sub.ai_review.dict() if sub.ai_review else None
        })
    
    return result


@router.get("/{submission_id}")
async def get_submission(
    submission_id: str,
    current_user: User = Depends(get_current_user)
):
    submission = await Submission.get(ObjectId(submission_id))
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    if submission.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return {
        "id": str(submission.id),
        "language": submission.language,
        "code_text": submission.code_text,
        "source": submission.source,
        "submitted_at": submission.submitted_at,
        "ai_review": submission.ai_review.dict() if submission.ai_review else None
    }
