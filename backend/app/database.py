
from contextlib import asynccontextmanager

from pymongo import AsyncMongoClient

from app.config import MONGODB_URI, DATABASE_NAME

client = None
database = None


@asynccontextmanager
async def lifespan(app):
    global client, database

    client = AsyncMongoClient(
        MONGODB_URI,
        serverSelectionTimeoutMS=5000,
    )

    try:
        await client.admin.command("ping")

        database = client[DATABASE_NAME]
        app.state.db = database

        print("MongoDB connected successfully.")

        yield

    finally:
        if client is not None:
            await client.close()

        print("MongoDB connection closed.")
