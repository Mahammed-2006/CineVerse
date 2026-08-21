from fastapi import APIRouter, Depends
from bson import ObjectId
from app.models.progress_log import ProgressLog
from app.models.user import User
from app.routes.auth import get_current_user

router = APIRouter()


@router.get("/")
async def get_progress_history(current_user: User = Depends(get_current_user)):
    logs = await ProgressLog.find(ProgressLog.user_id == current_user.id).sort("-logged_at").to_list()
    
    result = []
    for log in logs:
        result.append({
            "id": str(log.id),
            "note": log.note,
            "linked_submission_id": str(log.linked_submission_id) if log.linked_submission_id else None,
            "logged_at": log.logged_at
        })
    
    return result
