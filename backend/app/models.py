from pydantic import BaseModel, Field
from typing import Optional


class TTSRequest(BaseModel):
    text: str = Field(..., description="Text to convert to speech")
    model_type: Optional[str] = Field(default="regular", description="Model type: 'regular', 'multilingual', or 'turbo'")
    language: Optional[str] = Field(default="en", description="Language code (e.g., 'en', 'es', 'fr'). Required for multilingual model.")
    emotion_intensity: Optional[float] = Field(default=0.5, ge=0.0, le=1.0, description="Emotion intensity/exaggeration (0.0 to 1.0)")
    cfg_weight: Optional[float] = Field(default=0.5, ge=0.0, le=1.0, description="Classifier-free guidance weight (0.0 to 1.0)")


class VoiceCloneRequest(BaseModel):
    text: str = Field(..., description="Text to convert to speech")
    model_type: Optional[str] = Field(default="regular", description="Model type: 'regular', 'multilingual', or 'turbo'")
    language: Optional[str] = Field(default="en", description="Language code. Required for multilingual model.")
    emotion_intensity: Optional[float] = Field(default=0.5, ge=0.0, le=1.0, description="Emotion intensity/exaggeration (0.0 to 1.0)")
    cfg_weight: Optional[float] = Field(default=0.5, ge=0.0, le=1.0, description="Classifier-free guidance weight (0.0 to 1.0)")


class TTSResponse(BaseModel):
    audio_base64: str = Field(..., description="Base64 encoded audio data")
    format: str = Field(default="wav", description="Audio format")
    sample_rate: int = Field(default=24000, description="Audio sample rate")


class LanguagesResponse(BaseModel):
    languages: list[str] = Field(..., description="List of supported language codes")

class ModelInfo(BaseModel):
    id: str = Field(..., description="Model identifier")
    name: str = Field(..., description="Model display name")
    description: str = Field(..., description="Model description")
    languages: list[str] = Field(..., description="List of supported language codes")

class ModelsResponse(BaseModel):
    models: list[ModelInfo] = Field(..., description="List of available model types with descriptions")


class AudioSample(BaseModel):
    filename: str = Field(..., description="Audio file name")
    display_name: str = Field(..., description="Display name for the audio sample")
    url: str = Field(..., description="URL to access the audio file")


class AudioSamplesResponse(BaseModel):
    samples: list[AudioSample] = Field(..., description="List of available audio samples")
