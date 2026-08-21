from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from bson import ObjectId
from app.models.roadmap import Roadmap, Milestone
from app.models.user import User
from app.routes.auth import get_current_user

router = APIRouter()


@router.get("/")
async def get_roadmaps(current_user: User = Depends(get_current_user)):
    roadmaps = await Roadmap.find(Roadmap.user_id == current_user.id).to_list()
    
    result = []
    for roadmap in roadmaps:
        result.append({
            "id": str(roadmap.id),
            "language": roadmap.language,
            "generated_at": roadmap.generated_at,
            "current_step": roadmap.current_step,
            "milestones": [m.dict() for m in roadmap.milestones]
        })
    
    return result


@router.get("/{roadmap_id}")
async def get_roadmap(roadmap_id: str, current_user: User = Depends(get_current_user)):
    roadmap = await Roadmap.get(ObjectId(roadmap_id))
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    
    if roadmap.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return {
        "id": str(roadmap.id),
        "language": roadmap.language,
        "generated_at": roadmap.generated_at,
        "current_step": roadmap.current_step,
        "milestones": [m.dict() for m in roadmap.milestones]
    }


class UpdateMilestone(BaseModel):
    milestone_index: int
    completed: bool


@router.put("/{roadmap_id}/milestone")
async def update_milestone(
    roadmap_id: str,
    update: UpdateMilestone,
    current_user: User = Depends(get_current_user)
):
    roadmap = await Roadmap.get(ObjectId(roadmap_id))
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    
    if roadmap.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if update.milestone_index < 0 or update.milestone_index >= len(roadmap.milestones):
        raise HTTPException(status_code=400, detail="Invalid milestone index")
    
    milestone_data = roadmap.milestones[update.milestone_index].dict()
    milestone_data["completed"] = update.completed
    roadmap.milestones[update.milestone_index] = Milestone(**milestone_data)
    
    if update.completed and update.milestone_index == roadmap.current_step:
        roadmap.current_step = min(roadmap.current_step + 1, len(roadmap.milestones) - 1)
    
    await roadmap.save()
    
    return {"message": "Milestone updated successfully"}
