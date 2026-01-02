import io
from chatterbox.tts import ChatterboxTTS
import soundfile as sf


class TTSService:
    def __init__(self):
        self.model = ChatterboxTTS()
        self.sample_rate = 24000

    def generate_speech(
        self,
        text: str,
        language: str = "en",
        emotion_intensity: float = 0.5
    ) -> tuple[bytes, int]:
        """
        Generate speech from text using Chatterbox TTS.
        
        Args:
            text: Text to convert to speech
            language: Language code (default: "en")
            emotion_intensity: Emotion intensity from 0.0 to 1.0 (default: 0.5)
            
        Returns:
            Tuple of (audio_bytes, sample_rate)
        """
        try:
            audio = self.model.generate(
                text,
                language=language,
                emotion_intensity=emotion_intensity
            )
            
            # Convert numpy array to bytes
            buffer = io.BytesIO()
            sf.write(buffer, audio, self.sample_rate, format='WAV')
            audio_bytes = buffer.getvalue()
            
            return audio_bytes, self.sample_rate
        except Exception as e:
            raise RuntimeError(f"Failed to generate speech: {str(e)}")

    def generate_with_voice_clone(
        self,
        text: str,
        audio_prompt_path: str,
        language: str = "en",
        emotion_intensity: float = 0.5
    ) -> tuple[bytes, int]:
        """
        Generate speech with voice cloning using a reference audio file.
        
        Args:
            text: Text to convert to speech
            audio_prompt_path: Path to reference audio file for voice cloning
            language: Language code (default: "en")
            emotion_intensity: Emotion intensity from 0.0 to 1.0 (default: 0.5)
            
        Returns:
            Tuple of (audio_bytes, sample_rate)
        """
        try:
            audio = self.model.generate(
                text,
                audio_prompt_path=audio_prompt_path,
                language=language,
                emotion_intensity=emotion_intensity
            )
            
            # Convert numpy array to bytes
            buffer = io.BytesIO()
            sf.write(buffer, audio, self.sample_rate, format='WAV')
            audio_bytes = buffer.getvalue()
            
            return audio_bytes, self.sample_rate
        except Exception as e:
            raise RuntimeError(f"Failed to generate speech with voice clone: {str(e)}")

    def get_supported_languages(self) -> list[str]:
        """
        Get list of supported language codes.
        
        Returns:
            List of language codes
        """
        # Common languages supported by Chatterbox TTS
        # This can be extended based on actual model capabilities
        return [
            "en",  # English
            "es",  # Spanish
            "fr",  # French
            "de",  # German
            "it",  # Italian
            "pt",  # Portuguese
            "zh",  # Chinese
            "ja",  # Japanese
            "ko",  # Korean
            "ru",  # Russian
        ]

