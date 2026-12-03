import asyncio
from google import genai
from google.genai import types
from app.config import GEMINI_API_KEY

from datetime import datetime, timezone
from typing import Annotated

from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.config import FRONTEND_ORIGIN
from app.database import lifespan
from app.auth import get_current_user

from app.auth import router as auth_router


app = FastAPI(
    title="The Hope API",
    description="Backend API for The Hope mental wellness portal.",
    version="1.0.0",
    lifespan=lifespan,
)
app.include_router(auth_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_ORIGIN,
        "http://localhost:5500",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to The Hope API",
        "status": "running",
    }


@app.get("/api/health")
async def health_check(request: Request):
    db = getattr(request.app.state, "db", None)

    if db is None:
        return {
            "status": "error",
            "database": "not connected",
        }

    try:
        await db.command("ping")
        return {
            "status": "healthy",
            "database": "connected",
        }
    except Exception:
        return {
            "status": "error",
            "database": "unavailable",
        }


class WHO5Request(BaseModel):
    answers: list[Annotated[int, Field(ge=0, le=5)]] = Field(
        min_length=5,
        max_length=5,
    )


@app.post("/api/assessments/who5")
async def calculate_who5(
    payload: WHO5Request,
    request: Request,
    user: dict = Depends(get_current_user),
):
    # Calculate the WHO-5 score
    raw_score = sum(payload.answers)
    percentage_score = raw_score * 4
    needs_follow_up = raw_score < 13

    if needs_follow_up:
        message = (
            "Your responses suggest that your well-being may "
            "benefit from further attention. Consider speaking "
            "with a qualified health professional."
        )
    else:
        message = (
            "Thank you for completing the assessment. "
            "Remember to keep making time for your well-being."
        )

    # Access the MongoDB database
    db = getattr(request.app.state, "db", None)

    if db is None:
        raise HTTPException(
            status_code=503,
            detail="The database is currently unavailable.",
        )

    # Prepare the assessment document
    assessment_document = {
    "user_id": str(user["_id"]),
    "assessment": "WHO-5",
    "answers": payload.answers,
    "raw_score": raw_score,
    "percentage_score": percentage_score,
    "needs_follow_up": needs_follow_up,
    "is_diagnostic": False,
    "created_at": datetime.now(timezone.utc),
}

    # Save the assessment in MongoDB
    try:
        result = await db["assessments"].insert_one(
            assessment_document
        )
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not save the assessment. Please try again.",
        )

    # Return the result to the frontend
    return {
        "assessment": "WHO-5",
        "assessment_id": str(result.inserted_id),
        "raw_score": raw_score,
        "percentage_score": percentage_score,
        "needs_follow_up": needs_follow_up,
        "message": message,
        "is_diagnostic": False,
        "saved": True,
    }






# -----------------------------
# Mental Wellness Resources API
# -----------------------------

DEFAULT_RESOURCES = [
    {
        "title": "Understanding Mental Health",
        "description": (
            "Explore reliable information about mental health, "
            "well-being, and available support."
        ),
        "category": "Mental Health",
        "source": "World Health Organization",
        "url": "https://www.who.int/health-topics/mental-health",
    },
    {
        "title": "Caring for Your Mental Health",
        "description": (
            "Learn about self-care, everyday well-being, "
            "and when to consider professional support."
        ),
        "category": "Self-Care",
        "source": "National Institute of Mental Health",
        "url": (
            "https://www.nimh.nih.gov/health/topics/"
            "caring-for-your-mental-health"
        ),
    },
    {
        "title": "Tele-MANAS",
        "description": (
            "Visit India's official Tele-MANAS mental health "
            "support service information page."
        ),
        "category": "Get Support",
        "source": "Ministry of Health and Family Welfare, India",
        "url": "https://www.mohfw.gov.in/tele-manas",
    },
]


@app.get("/api/resources")
async def get_resources(request: Request):
    db = getattr(request.app.state, "db", None)

    if db is None:
        raise HTTPException(
            status_code=503,
            detail="The database is currently unavailable.",
        )

    collection = db["resources"]

    try:
        # Add starter resources only if the collection is empty.
        if await collection.count_documents({}) == 0:
            await collection.insert_many(DEFAULT_RESOURCES)

        # Return resources without MongoDB's internal _id field.
        cursor = collection.find(
            {},
            {"_id": 0},
        ).sort("title", 1)

        resources = await cursor.to_list(length=100)

        return {
            "count": len(resources),
            "resources": resources,
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not retrieve wellness resources.",
        )



# AI Companion

class CompanionRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


@app.post("/api/companion/chat")
async def companion_chat(
    payload: CompanionRequest,
    user: dict = Depends(get_current_user),
):
    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="AI service is not configured. Please check the backend environment.",
        )

    message = payload.message.strip()

    if not message:
        raise HTTPException(
            status_code=422,
            detail="Please enter a message.",
        )

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)

        response = await asyncio.to_thread(
            client.models.generate_content,
            model="gemini-3.5-flash-lite",
            contents=message,
            config=types.GenerateContentConfig(
                system_instruction=(
                    "You are The Hope Companion, a warm, empathetic "
                    "wellness-support assistant. Listen without judgment, "
                    "validate feelings, and offer gentle, practical coping "
                    "ideas when appropriate. Keep replies concise and friendly. "
                    "You are not a therapist or a diagnostic tool. Never diagnose "
                    "mental health conditions or recommend changing medication. "
                    "If someone may be in immediate danger or considering "
                    "self-harm, encourage them to contact local emergency "
                    "services or a trusted person who can help right away."
                ),
                max_output_tokens=500,
            ),
        )

        reply = response.text

        if not reply:
            raise HTTPException(
                status_code=502,
                detail="The AI could not generate a reply. Please try again.",
            )

        return {"reply": reply}

    
    except HTTPException:
        raise
    except Exception as exc:
        error_message = str(exc)

        if GEMINI_API_KEY:
            error_message = error_message.replace(
                GEMINI_API_KEY, "[REDACTED]"
            )

        print(
            f"Gemini API error ({type(exc).__name__}): "
            f"{error_message}"
        )

        raise HTTPException(
            status_code=502,
            detail="The Companion is temporarily unavailable. Please try again.",
        )
