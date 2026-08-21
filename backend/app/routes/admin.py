from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from bson import ObjectId
from datetime import datetime
from app.models.user import User
from app.models.submission import Submission
from app.models.progress_log import ProgressLog
from app.models.daily_challenge import DailyChallenge
from app.routes.auth import get_current_admin

router = APIRouter()


@router.get("/users")
async def get_all_users(
    skip: int = 0,
    limit: int = 50,
    search: Optional[str] = None,
    current_admin: User = Depends(get_current_admin)
):
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]
    
    users = await User.find(query).skip(skip).limit(limit).to_list()
    
    result = []
    for user in users:
        result.append({
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "primary_language": user.primary_language,
            "current_level": user.current_level,
            "created_at": user.created_at
        })
    
    return result


@router.get("/users/{user_id}")
async def get_user_detail(user_id: str, current_admin: User = Depends(get_current_admin)):
    user = await User.get(ObjectId(user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    submissions = await Submission.find(Submission.user_id == user.id).sort("-submitted_at").to_list()
    progress_logs = await ProgressLog.find(ProgressLog.user_id == user.id).sort("-logged_at").to_list()
    
    submission_history = []
    for sub in submissions:
        submission_history.append({
            "id": str(sub.id),
            "language": sub.language,
            "code_text": sub.code_text,
            "source": sub.source,
            "submitted_at": sub.submitted_at,
            "ai_review": sub.ai_review.dict() if sub.ai_review else None
        })
    
    progress_history = []
    for log in progress_logs:
        progress_history.append({
            "id": str(log.id),
            "note": log.note,
            "linked_submission_id": str(log.linked_submission_id) if log.linked_submission_id else None,
            "logged_at": log.logged_at
        })
    
    return {
        "user": {
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "primary_language": user.primary_language,
            "current_level": user.current_level,
            "created_at": user.created_at
        },
        "submission_history": submission_history,
        "progress_history": progress_history
    }


class AdminNote(BaseModel):
    note: str


@router.post("/users/{user_id}/note")
async def add_admin_note(
    user_id: str,
    note_data: AdminNote,
    current_admin: User = Depends(get_current_admin)
):
    user = await User.get(ObjectId(user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    from app.models.progress_log import ProgressLog
    progress_log = ProgressLog(
        user_id=user.id,
        note=f"[Admin Note by {current_admin.name}]: {note_data.note}"
    )
    await progress_log.save()
    
    return {"message": "Note added successfully"}


# ─── Challenge Management ───────────────────────────────────────────────────

class QueueChallengeRequest(BaseModel):
    title: str
    problem_text: str
    difficulty: str  # "Easy" | "Medium" | "Hard"
    language: str = "any"
    topic_tags: List[str] = []
    date_assigned: datetime  # ISO datetime for when this challenge goes live
    test_cases: Optional[List[dict]] = None  # Test cases with input and expected output


@router.get("/challenges")
async def list_all_challenges(current_admin: User = Depends(get_current_admin)):
    """List all daily challenges sorted by date (past, today, upcoming)."""
    challenges = await DailyChallenge.find_all().sort("+date_assigned").to_list()
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    result = []
    for ch in challenges:
        day_start = ch.date_assigned.replace(hour=0, minute=0, second=0, microsecond=0)
        if day_start < today:
            status = "past"
        elif day_start == today:
            status = "active"
        else:
            status = "upcoming"

        result.append({
            "id": str(ch.id),
            "title": ch.problem_text.split("\n")[0][:80] if ch.problem_text else "Untitled",
            "problem_text": ch.problem_text,
            "difficulty": ch.difficulty,
            "language": ch.language,
            "topic_tags": ch.topic_tags or [],
            "date_assigned": ch.date_assigned.isoformat(),
            "status": status,
            "title_slug": ch.title_slug or "",
        })

    return result


@router.post("/challenges")
async def queue_challenge(
    payload: QueueChallengeRequest,
    current_admin: User = Depends(get_current_admin),
):
    """Create and queue a new custom daily challenge for a specific date/time."""
    # Build the problem text combining title + body
    full_text = f"{payload.title}\n\n{payload.problem_text}"

    new_challenge = DailyChallenge(
        language=payload.language,
        difficulty=payload.difficulty,
        problem_text=full_text,
        date_assigned=payload.date_assigned,
        topic_tags=payload.topic_tags,
        test_cases=payload.test_cases,
    )
    await new_challenge.save()

    return {
        "message": "Challenge queued successfully",
        "id": str(new_challenge.id),
        "date_assigned": new_challenge.date_assigned.isoformat(),
    }


@router.delete("/challenges/{challenge_id}")
async def delete_challenge(
    challenge_id: str,
    current_admin: User = Depends(get_current_admin),
):
    """Delete a queued challenge."""
    challenge = await DailyChallenge.get(ObjectId(challenge_id))
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
    await challenge.delete()
    return {"message": "Challenge deleted"}
