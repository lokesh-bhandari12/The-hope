
from datetime import datetime, timedelta, timezone

import jwt
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import APIKeyCookie
from pydantic import BaseModel, Field, field_validator
from pwdlib import PasswordHash
from pymongo.errors import DuplicateKeyError

from app.config import AUTH_SECRET_KEY


router = APIRouter(prefix="/api/auth", tags=["Authentication"])

password_hasher = PasswordHash.recommended()
cookie_scheme = APIKeyCookie(name="hope_session", auto_error=False)

TOKEN_LIFETIME_HOURS = 24


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Please enter your name.")
        return value

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        value = value.strip().lower()
        if "@" not in value or "." not in value.rsplit("@", 1)[-1]:
            raise ValueError("Please enter a valid email address.")
        return value


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value: str) -> str:
        return value.strip().lower()


def create_access_token(user_id: str) -> str:
    if not AUTH_SECRET_KEY:
        raise RuntimeError("AUTH_SECRET_KEY is not configured.")

    expires_at = datetime.now(timezone.utc) + timedelta(
        hours=TOKEN_LIFETIME_HOURS
    )

    return jwt.encode(
        {"sub": user_id, "exp": expires_at},
        AUTH_SECRET_KEY,
        algorithm="HS256",
    )


def set_session_cookie(response: Response, user_id: str) -> None:
    token = create_access_token(user_id)

    response.set_cookie(
        key="hope_session",
        value=token,
        httponly=True,
        secure=False,  # Local HTTP development only; use True with HTTPS.
        samesite="lax",
        max_age=TOKEN_LIFETIME_HOURS * 60 * 60,
        path="/",
    )


def public_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
    }


async def get_current_user(
    request: Request,
    token: str | None = Depends(cookie_scheme),
) -> dict:
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please log in to continue.",
        )

    if not AUTH_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Authentication is not configured.",
        )

    try:
        payload = jwt.decode(
            token,
            AUTH_SECRET_KEY,
            algorithms=["HS256"],
        )
        user_id = payload.get("sub")

        if not user_id or not ObjectId.is_valid(user_id):
            raise ValueError("Invalid user ID")
    except (jwt.InvalidTokenError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session is invalid or expired. Please log in again.",
        )

    user = await request.app.state.db["users"].find_one(
        {"_id": ObjectId(user_id)}
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )

    return user


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterRequest,
    request: Request,
    response: Response,
):
    db = request.app.state.db
    users = db["users"]

    # Enforce unique email addresses in MongoDB.
    await users.create_index("email", unique=True)

    existing_user = await users.find_one({"email": data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = {
        "name": data.name,
        "email": data.email,
        "password_hash": password_hasher.hash(data.password),
        "created_at": datetime.now(timezone.utc),
    }

    try:
        result = await users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    
    return {
    "message": "Account created successfully. Please log in.",
    "user": {
        "id": str(result.inserted_id),
        "name": data.name,
        "email": data.email,
    },
}



@router.post("/login")
async def login(
    data: LoginRequest,
    request: Request,
    response: Response,
):
    users = request.app.state.db["users"]
    user = await users.find_one({"email": data.email})

    if not user or not password_hasher.verify(
        data.password, user["password_hash"]
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    set_session_cookie(response, str(user["_id"]))

    return {
        "message": "Logged in successfully.",
        "user": public_user(user),
    }


@router.get("/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"user": public_user(user)}


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(
        key="hope_session",
        httponly=True,
        secure=False,  # Must match the local-development cookie settings.
        samesite="lax",
        path="/",
    )
    return {"message": "Logged out successfully."}
