import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.api.routes import router

load_dotenv()

app = FastAPI(
    title="Chatterbox TTS API",
    description="Text-to-Speech API using Chatterbox TTS with emotion control and voice cloning",
    version="1.0.0"
)

# CORS configuration
cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(router, prefix="/api", tags=["TTS"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Chatterbox TTS API",
        "version": "1.0.0",
        "docs": "/docs"
    }

