from pydantic import BaseModel, Field
from typing import Optional


class TTSRequest(BaseModel):
    text: str = Field(..., description="Text to convert to speech")
    language: Optional[str] = Field(default="en", description="Language code (e.g., 'en', 'es', 'fr')")
    emotion_intensity: Optional[float] = Field(default=0.5, ge=0.0, le=1.0, description="Emotion intensity (0.0 to 1.0)")


class VoiceCloneRequest(BaseModel):
    text: str = Field(..., description="Text to convert to speech")
    language: Optional[str] = Field(default="en", description="Language code")
    emotion_intensity: Optional[float] = Field(default=0.5, ge=0.0, le=1.0, description="Emotion intensity (0.0 to 1.0)")


class TTSResponse(BaseModel):
    audio_base64: str = Field(..., description="Base64 encoded audio data")
    format: str = Field(default="wav", description="Audio format")
    sample_rate: int = Field(default=24000, description="Audio sample rate")


class LanguagesResponse(BaseModel):
    languages: list[str] = Field(..., description="List of supported language codes")

