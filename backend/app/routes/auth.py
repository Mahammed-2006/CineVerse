from fastapi import APIRouter, HTTPException, Depends, status, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional
from bson import ObjectId
from app.models.user import User
from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token
from app.core.database import connect_to_mongo

router = APIRouter()
security = HTTPBearer()


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    primary_language: str = ""


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


@router.post("/signup", response_model=TokenResponse)
async def signup(user_data: UserSignup):
    existing_user = await User.find_one(User.email == user_data.email)
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash = get_password_hash(user_data.password)
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=password_hash,
        primary_language=user_data.primary_language,
        role="user"
    )
    
    await new_user.save()
    
    access_token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
    
    return TokenResponse(
        access_token=access_token,
        user={
            "id": str(new_user.id),
            "name": new_user.name,
            "email": new_user.email,
            "role": new_user.role,
            "primary_language": new_user.primary_language,
            "current_level": new_user.current_level
        }
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await User.find_one(User.email == credentials.email)
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    
    return TokenResponse(
        access_token=access_token,
        user={
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "primary_language": user.primary_language,
            "current_level": user.current_level
        }
    )


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await User.get(ObjectId(user_id))
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user


async def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return current_user
