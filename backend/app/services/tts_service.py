import torch
import numpy as np
from chatterbox.tts import ChatterboxTTS
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from chatterbox.tts_turbo import ChatterboxTurboTTS
import soundfile as sf
import librosa
import tempfile
import os
import time
from typing import Literal


ModelType = Literal["regular", "multilingual", "turbo"]


class TTSService:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        
        # Lazy load models - only load when needed
        self._models: dict[ModelType, any] = {}
        self._sample_rates: dict[ModelType, int] = {}
        
        # Create a default audio file for basic generation (when no voice cloning is requested)
        # This provides a reference voice for zero-shot TTS
        self._default_audio_path = self._create_default_audio()
    
    def _get_model(self, model_type: ModelType = "regular"):
        """Get or load the specified model type."""
        if model_type not in self._models:
            if model_type == "regular":
                model = ChatterboxTTS.from_pretrained(device=self.device)
            elif model_type == "multilingual":
                model = ChatterboxMultilingualTTS.from_pretrained(device=self.device)
            elif model_type == "turbo":
                model = ChatterboxTurboTTS.from_pretrained(device=self.device)
            else:
                raise ValueError(f"Unknown model type: {model_type}")
            
            self._models[model_type] = model
            self._sample_rates[model_type] = model.sr
        
        return self._models[model_type]
    
    def _get_sample_rate(self, model_type: ModelType = "regular") -> int:
        """Get the sample rate for the specified model type."""
        if model_type not in self._sample_rates:
            self._get_model(model_type)  # This will set the sample rate
        return self._sample_rates[model_type]
    
    def _create_default_audio(self) -> str:
        """Get path to default audio sample for basic TTS generation."""
        # Use an actual audio sample file from the audio_samples directory
        # This provides real audio features for the model to work with
        current_dir = os.path.dirname(os.path.abspath(__file__))
        audio_samples_dir = os.path.join(current_dir, '..', 'audio_samples')
        default_audio_path = os.path.join(audio_samples_dir, 'male_petergriffin.wav')
        
        # Resolve the path and ensure it exists
        default_audio_path = os.path.normpath(default_audio_path)
        if not os.path.exists(default_audio_path):
            raise FileNotFoundError(
                f"Default audio sample not found at {default_audio_path}. "
                "Please ensure audio_samples/male_petergriffin.wav exists."
            )
        
        return default_audio_path

    def generate_speech(
        self,
        text: str,
        model_type: ModelType = "regular",
        language: str = "en",
        emotion_intensity: float = 0.5,
        cfg_weight: float = 0.5
    ) -> tuple[bytes, int]:
        """
        Generate speech from text using Chatterbox TTS.
        
        Args:
            text: Text to convert to speech
            model_type: Model type - "regular", "multilingual", or "turbo" (default: "regular")
            language: Language code (default: "en") - Required for multilingual model
            emotion_intensity: Emotion intensity/exaggeration from 0.0 to 1.0 (default: 0.5)
            cfg_weight: Classifier-free guidance weight from 0.0 to 1.0 (default: 0.5)
            
        Returns:
            Tuple of (audio_bytes, sample_rate)
        """
        # Validate inputs
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")
        if model_type not in ["regular", "multilingual", "turbo"]:
            raise ValueError(f"Invalid model_type: {model_type}. Must be 'regular', 'multilingual', or 'turbo'")
        if not 0.0 <= emotion_intensity <= 1.0:
            raise ValueError("emotion_intensity must be between 0.0 and 1.0")
        if not 0.0 <= cfg_weight <= 1.0:
            raise ValueError("cfg_weight must be between 0.0 and 1.0")
        
        try:
            model = self._get_model(model_type)
            sample_rate = self._get_sample_rate(model_type)
            exaggeration = emotion_intensity
            
            # Build generation parameters
            generate_kwargs = {
                "exaggeration": exaggeration,
                "cfg_weight": cfg_weight
            }
            
            # For turbo model, audio_prompt_path is required
            # For regular and multilingual, we use default audio for consistency
            if model_type == "turbo":
                # Turbo model requires audio_prompt_path
                generate_kwargs["audio_prompt_path"] = self._default_audio_path
            else:
                # Regular and multilingual can work without audio_prompt_path,
                # but we use default for consistency
                generate_kwargs["audio_prompt_path"] = self._default_audio_path
            
            # For multilingual model, add language_id
            if model_type == "multilingual":
                generate_kwargs["language_id"] = language
            
            audio = model.generate(text, **generate_kwargs)
            
            # Convert numpy array to bytes
            # Write to temporary file first, then read as bytes
            tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
            tmp_path = tmp_file.name
            tmp_file.close()  # Close the file so soundfile can write to it
            
            try:
                # Convert tensor to numpy array if needed
                if hasattr(audio, 'cpu'):
                    # It's a PyTorch tensor
                    audio = audio.cpu().detach().numpy()
                elif not isinstance(audio, np.ndarray):
                    # Try to convert to numpy
                    audio = np.array(audio)
                
                # Ensure audio is 1D (flatten if needed)
                if len(audio.shape) > 1:
                    audio = audio.flatten()
                
                # Convert to float32 if needed
                if audio.dtype != np.float32:
                    audio = audio.astype(np.float32)
                
                # Normalize audio to [-1, 1] range
                # Check the actual range of the audio
                max_val = np.abs(audio).max()
                
                # Validate audio is not all zeros (use a more lenient threshold)
                if max_val < 1e-8:
                    raise RuntimeError("Generated audio is all zeros or too quiet")
                
                # Normalize if audio is outside [-1, 1] range
                if max_val > 1.0:
                    # Audio might be in int16 range or other scale, normalize it
                    audio = audio / max_val
                # Don't amplify quiet audio - let it be as is if it's already in valid range
                
                # Final clip to ensure values are in valid range [-1, 1]
                audio = np.clip(audio, -1.0, 1.0)
                
                # Write with explicit PCM_16 subtype for maximum compatibility
                sf.write(tmp_path, audio, sample_rate, format='WAV', subtype='PCM_16')
                
                # Verify file was written
                if not os.path.exists(tmp_path) or os.path.getsize(tmp_path) == 0:
                    raise RuntimeError(f"Failed to write audio file: {tmp_path}")
                
                with open(tmp_path, 'rb') as f:
                    audio_bytes = f.read()
                return audio_bytes, sample_rate
            finally:
                # Clean up temporary file
                if os.path.exists(tmp_path):
                    os.unlink(tmp_path)
        except Exception as e:
            raise RuntimeError(f"Failed to generate speech: {str(e)}")

    def _ensure_minimum_audio_length(self, audio_path: str, min_duration: float = 3.0) -> str:
        """
        Ensure audio file meets minimum duration requirement and correct sample rate.
        Supports multiple audio formats including MP3, WAV, OGG, etc.
        
        Args:
            audio_path: Path to audio file
            min_duration: Minimum duration in seconds (default: 3.0)
            
        Returns:
            Path to audio file (original or processed temporary file)
        """
        if not os.path.exists(audio_path):
            raise FileNotFoundError(f"Audio file not found: {audio_path}")
        
        # Use librosa to load audio - it supports MP3, WAV, OGG, and many other formats
        # librosa automatically converts to mono and handles resampling
        # Use a default sample rate (24000) for processing - actual model sample rate will be used later
        default_sr = 24000
        try:
            audio_data, sample_rate = librosa.load(audio_path, sr=default_sr, mono=True, dtype=np.float32)
        except Exception as e:
            raise ValueError(f"Failed to load audio file {audio_path}: {str(e)}")
        
        duration = len(audio_data) / sample_rate
        
        # Check if we need to pad or if we can use the original
        needs_processing = duration < min_duration
        
        # Always create a new WAV file to ensure format consistency
        # The model expects a properly formatted WAV file
        tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
        tmp_path = tmp_file.name
        tmp_file.close()  # Close the file so soundfile can write to it
        
        # Write with explicit PCM_16 subtype for maximum compatibility
        # Ensure audio is in the right format (float32, normalized to [-1, 1])
        if audio_data.dtype != np.float32:
            audio_data = audio_data.astype(np.float32)
        # Ensure values are in valid range
        audio_data = np.clip(audio_data, -1.0, 1.0)
        
        # Write the file
        sf.write(tmp_path, audio_data, default_sr, format='WAV', subtype='PCM_16')
        
        # Force file system sync to ensure file is fully written (Unix only)
        if hasattr(os, 'sync'):
            os.sync()
        
        # Small delay to ensure file is flushed (Windows)
        time.sleep(0.05)
        
        # Verify the file was written correctly
        if not os.path.exists(tmp_path) or os.path.getsize(tmp_path) == 0:
            raise RuntimeError(f"Failed to write audio file: {tmp_path}")
        
        # Verify file can be read with soundfile (what the model likely uses)
        try:
            test_read_sf, test_sr = sf.read(tmp_path)
            if len(test_read_sf) == 0:
                raise RuntimeError(f"Audio file is empty after writing: {tmp_path}")
        except Exception as e:
            raise RuntimeError(f"Failed to verify audio file with soundfile {tmp_path}: {str(e)}")
        
        # Also verify with librosa (backup check)
        try:
            test_read_librosa, test_sr = librosa.load(tmp_path, sr=None, mono=False)
            if len(test_read_librosa) == 0:
                raise RuntimeError(f"Audio file is empty when read with librosa: {tmp_path}")
        except Exception as e:
            raise RuntimeError(f"Failed to verify audio file with librosa {tmp_path}: {str(e)}")
        
        if not needs_processing:
            return tmp_path
        
        # Pad audio with silence to meet minimum duration
        samples_needed = int(min_duration * default_sr)
        padding_samples = samples_needed - len(audio_data)
        
        if padding_samples > 0:
            # Pad with silence at the end
            audio_data = np.pad(audio_data, (0, padding_samples), mode='constant', constant_values=0)
        
        # Save to temporary file as WAV
        tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
        tmp_path = tmp_file.name
        tmp_file.close()  # Close the file so soundfile can write to it
        
        # Write with explicit PCM_16 subtype for maximum compatibility
        # Ensure audio is in the right format (float32, normalized to [-1, 1])
        if audio_data.dtype != np.float32:
            audio_data = audio_data.astype(np.float32)
        # Ensure values are in valid range
        audio_data = np.clip(audio_data, -1.0, 1.0)
        
        sf.write(tmp_path, audio_data, default_sr, format='WAV', subtype='PCM_16')
        
        # Force file system sync to ensure file is fully written
        if hasattr(os, 'sync'):
            os.sync()
        
        # Verify the file was written correctly
        if not os.path.exists(tmp_path) or os.path.getsize(tmp_path) == 0:
            raise RuntimeError(f"Failed to write audio file: {tmp_path}")
        
        # Verify file can be read with soundfile (what the model likely uses internally)
        try:
            test_read_sf, test_sr = sf.read(tmp_path)
            if len(test_read_sf) == 0:
                raise RuntimeError(f"Audio file is empty when read with soundfile: {tmp_path}")
        except Exception as e:
            raise RuntimeError(f"Failed to verify audio file with soundfile {tmp_path}: {str(e)}")
        
        # Also verify with librosa (backup check)
        try:
            test_read_librosa, test_sr = librosa.load(tmp_path, sr=None, mono=False)
            if len(test_read_librosa) == 0:
                raise RuntimeError(f"Audio file is empty when read with librosa: {tmp_path}")
        except Exception as e:
            raise RuntimeError(f"Failed to verify audio file with librosa {tmp_path}: {str(e)}")
        
        return tmp_path

    def generate_with_voice_clone(
        self,
        text: str,
        audio_prompt_path: str,
        model_type: ModelType = "regular",
        language: str = "en",
        emotion_intensity: float = 0.5,
        cfg_weight: float = 0.5
    ) -> tuple[bytes, int]:
        """
        Generate speech with voice cloning using a reference audio file.
        
        Args:
            text: Text to convert to speech
            audio_prompt_path: Path to reference audio file for voice cloning
            model_type: Model type - "regular", "multilingual", or "turbo" (default: "regular")
            language: Language code (default: "en") - Required for multilingual model
            emotion_intensity: Emotion intensity/exaggeration from 0.0 to 1.0 (default: 0.5)
            cfg_weight: Classifier-free guidance weight from 0.0 to 1.0 (default: 0.5)
            
        Returns:
            Tuple of (audio_bytes, sample_rate)
        """
        # Validate inputs
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")
        if not audio_prompt_path or not os.path.exists(audio_prompt_path):
            raise FileNotFoundError(f"Audio file not found: {audio_prompt_path}")
        if model_type not in ["regular", "multilingual", "turbo"]:
            raise ValueError(f"Invalid model_type: {model_type}. Must be 'regular', 'multilingual', or 'turbo'")
        if not 0.0 <= emotion_intensity <= 1.0:
            raise ValueError("emotion_intensity must be between 0.0 and 1.0")
        if not 0.0 <= cfg_weight <= 1.0:
            raise ValueError("cfg_weight must be between 0.0 and 1.0")
        
        padded_audio_path = None
        try:
            model = self._get_model(model_type)
            sample_rate = self._get_sample_rate(model_type)
            
            # Ensure audio file meets minimum duration requirement
            padded_audio_path = self._ensure_minimum_audio_length(audio_prompt_path)
            
            # Verify the processed file exists and is readable
            if not os.path.exists(padded_audio_path):
                raise FileNotFoundError(f"Processed audio file not found: {padded_audio_path}")
            if os.path.getsize(padded_audio_path) == 0:
                raise ValueError(f"Processed audio file is empty: {padded_audio_path}")
            
            # Try to read the file with librosa to verify it's valid
            try:
                test_audio, test_sr = librosa.load(padded_audio_path, sr=None, mono=False)
                if len(test_audio) == 0:
                    raise ValueError(f"Audio file contains no data: {padded_audio_path}")
            except Exception as e:
                raise ValueError(f"Audio file is not readable: {padded_audio_path}, error: {str(e)}")
            
            # Map emotion_intensity to exaggeration parameter
            exaggeration = emotion_intensity
            
            # Build generation parameters
            generate_kwargs = {
                "audio_prompt_path": padded_audio_path,
                "exaggeration": exaggeration,
                "cfg_weight": cfg_weight
            }
            
            # For multilingual model, add language_id
            if model_type == "multilingual":
                generate_kwargs["language_id"] = language
            
            audio = model.generate(text, **generate_kwargs)
            
            # Convert numpy array to bytes
            # Write to temporary file first, then read as bytes
            tmp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
            tmp_output_path = tmp_file.name
            tmp_file.close()  # Close the file so soundfile can write to it
            
            try:
                # Convert tensor to numpy array if needed
                if hasattr(audio, 'cpu'):
                    # It's a PyTorch tensor
                    audio = audio.cpu().detach().numpy()
                elif not isinstance(audio, np.ndarray):
                    # Try to convert to numpy
                    audio = np.array(audio)
                
                # Ensure audio is 1D (flatten if needed)
                if len(audio.shape) > 1:
                    audio = audio.flatten()
                
                # Convert to float32 if needed
                if audio.dtype != np.float32:
                    audio = audio.astype(np.float32)
                
                # Normalize audio to [-1, 1] range
                # Check the actual range of the audio
                max_val = np.abs(audio).max()
                
                # Validate audio is not all zeros (use a more lenient threshold)
                if max_val < 1e-8:
                    raise RuntimeError("Generated audio is all zeros or too quiet")
                
                # Normalize if audio is outside [-1, 1] range
                if max_val > 1.0:
                    # Audio might be in int16 range or other scale, normalize it
                    audio = audio / max_val
                # Don't amplify quiet audio - let it be as is if it's already in valid range
                
                # Final clip to ensure values are in valid range [-1, 1]
                audio = np.clip(audio, -1.0, 1.0)
                
                # Write with explicit PCM_16 subtype for maximum compatibility
                sf.write(tmp_output_path, audio, sample_rate, format='WAV', subtype='PCM_16')
                
                # Verify file was written
                if not os.path.exists(tmp_output_path) or os.path.getsize(tmp_output_path) == 0:
                    raise RuntimeError(f"Failed to write audio file: {tmp_output_path}")
                
                with open(tmp_output_path, 'rb') as f:
                    audio_bytes = f.read()
                return audio_bytes, sample_rate
            finally:
                # Clean up temporary output file
                if os.path.exists(tmp_output_path):
                    os.unlink(tmp_output_path)
        except Exception as e:
            raise RuntimeError(f"Failed to generate speech with voice clone: {str(e)}")
        finally:
            # Clean up temporary padded file if it was created
            if padded_audio_path and padded_audio_path != audio_prompt_path and os.path.exists(padded_audio_path):
                try:
                    os.unlink(padded_audio_path)
                except:
                    pass

    def get_supported_languages(self, model_type: ModelType = "multilingual") -> list[str]:
        """
        Get list of supported language codes for the specified model type.
        
        Args:
            model_type: Model type to get languages for (default: "multilingual")
        
        Returns:
            List of language codes
        """
        if model_type == "multilingual":
            # All languages supported by Chatterbox Multilingual TTS
            return [
                "ar",  # Arabic
                "da",  # Danish
                "de",  # German
                "el",  # Greek
                "en",  # English
                "es",  # Spanish
                "fi",  # Finnish
                "fr",  # French
                "he",  # Hebrew
                "hi",  # Hindi
                "it",  # Italian
                "ja",  # Japanese
                "ko",  # Korean
                "ms",  # Malay
                "nl",  # Dutch
                "no",  # Norwegian
                "pl",  # Polish
                "pt",  # Portuguese
                "ru",  # Russian
                "sv",  # Swedish
                "sw",  # Swahili
                "tr",  # Turkish
                "zh",  # Chinese
            ]
        else:
            # Regular and Turbo models are English-only
            return ["en"]
    
    def get_available_models(self) -> list[dict]:
        """
        Get list of available model types with their descriptions.
        
        Returns:
            List of model information dictionaries
        """
        return [
            {
                "id": "regular",
                "name": "Chatterbox (English)",
                "description": "500M model, English-only, supports CFG & Exaggeration tuning",
                "languages": ["en"]
            },
            {
                "id": "multilingual",
                "name": "Chatterbox Multilingual",
                "description": "500M model, supports 23+ languages, zero-shot cloning",
                "languages": self.get_supported_languages("multilingual")
            },
            {
                "id": "turbo",
                "name": "Chatterbox Turbo",
                "description": "350M model, English-only, faster generation, supports paralinguistic tags",
                "languages": ["en"]
            }
        ]

