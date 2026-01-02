import base64
import os
import tempfile
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse

from app.models import TTSRequest, TTSResponse, LanguagesResponse, ModelsResponse
from app.services.tts_service import TTSService

router = APIRouter()
tts_service = TTSService()


@router.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "chatterbox-tts-api"}


@router.post("/tts/generate", response_model=TTSResponse)
async def generate_tts(request: TTSRequest):
    """
    Generate speech from text using Chatterbox TTS.
    
    Supports emotion control and multilingual text-to-speech.
    """
    try:
        model_type = request.model_type or "regular"
        if model_type not in ["regular", "multilingual", "turbo"]:
            raise HTTPException(status_code=400, detail="model_type must be 'regular', 'multilingual', or 'turbo'")
        
        audio_bytes, sample_rate = tts_service.generate_speech(
            text=request.text,
            model_type=model_type,
            language=request.language or "en",
            emotion_intensity=request.emotion_intensity or 0.5,
            cfg_weight=request.cfg_weight or 0.5
        )
        
        # Encode audio to base64
        audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
        
        return TTSResponse(
            audio_base64=audio_base64,
            format="wav",
            sample_rate=sample_rate
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS generation failed: {str(e)}")


@router.post("/tts/generate-with-voice", response_model=TTSResponse)
async def generate_tts_with_voice(
    text: str = Form(...),
    model_type: str = Form("regular"),
    language: str = Form("en"),
    emotion_intensity: float = Form(0.5),
    cfg_weight: float = Form(0.5),
    audio_file: UploadFile = File(...)
):
    """
    Generate speech with voice cloning using a reference audio file.
    
    Upload a reference audio file to clone the voice for the generated speech.
    """
    # Validate model_type
    if model_type not in ["regular", "multilingual", "turbo"]:
        raise HTTPException(status_code=400, detail="model_type must be 'regular', 'multilingual', or 'turbo'")
    
    # Validate emotion_intensity and cfg_weight ranges
    if not 0.0 <= emotion_intensity <= 1.0:
        raise HTTPException(status_code=400, detail="emotion_intensity must be between 0.0 and 1.0")
    if not 0.0 <= cfg_weight <= 1.0:
        raise HTTPException(status_code=400, detail="cfg_weight must be between 0.0 and 1.0")
    try:
        # Validate file type
        if not audio_file.content_type or not audio_file.content_type.startswith('audio/'):
            raise HTTPException(status_code=400, detail="File must be an audio file")
        
        # Save uploaded file temporarily with original extension
        # Determine file extension from content type or filename
        file_ext = '.wav'  # default
        if audio_file.filename:
            _, ext = os.path.splitext(audio_file.filename)
            if ext:
                file_ext = ext.lower()
        elif audio_file.content_type:
            # Map content types to extensions
            content_type_map = {
                'audio/mpeg': '.mp3',
                'audio/mp3': '.mp3',
                'audio/wav': '.wav',
                'audio/wave': '.wav',
                'audio/x-wav': '.wav',
                'audio/ogg': '.ogg',
                'audio/vorbis': '.ogg',
            }
            file_ext = content_type_map.get(audio_file.content_type, '.wav')
        
        # Save uploaded file temporarily with original extension
        tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix=file_ext)
        tmp_path = tmp_file.name
        tmp_file.close()  # Close the file so it can be written to properly
        
        # Write the content to the file
        with open(tmp_path, 'wb') as f:
            content = await audio_file.read()
            f.write(content)
        
        try:
            audio_bytes, sample_rate = tts_service.generate_with_voice_clone(
                text=text,
                audio_prompt_path=tmp_path,
                model_type=model_type,
                language=language,
                emotion_intensity=emotion_intensity,
                cfg_weight=cfg_weight
            )
            
            # Encode audio to base64
            audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
            
            return TTSResponse(
                audio_base64=audio_base64,
                format="wav",
                sample_rate=sample_rate
            )
        finally:
            # Clean up temporary file
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
                
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Voice cloning failed: {str(e)}")


@router.get("/tts/languages", response_model=LanguagesResponse)
async def get_languages(model_type: str = "multilingual"):
    """Get list of supported languages for the specified model type."""
    try:
        if model_type not in ["regular", "multilingual", "turbo"]:
            raise HTTPException(status_code=400, detail="model_type must be 'regular', 'multilingual', or 'turbo'")
        languages = tts_service.get_supported_languages(model_type)
        return LanguagesResponse(languages=languages)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get languages: {str(e)}")

@router.get("/tts/models", response_model=ModelsResponse)
async def get_models():
    """Get list of available model types with descriptions."""
    try:
        models = tts_service.get_available_models()
        return ModelsResponse(models=models)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get models: {str(e)}")

