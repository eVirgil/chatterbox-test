import axios from 'axios';
import type { TTSRequest, TTSResponse, LanguagesResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const generateTTS = async (request: TTSRequest): Promise<TTSResponse> => {
  const response = await apiClient.post<TTSResponse>('/tts/generate', request);
  return response.data;
};

export const generateWithVoice = async (
  text: string,
  language: string,
  emotionIntensity: number,
  audioFile: File
): Promise<TTSResponse> => {
  const formData = new FormData();
  formData.append('audio_file', audioFile);
  formData.append('text', text);
  formData.append('language', language);
  formData.append('emotion_intensity', emotionIntensity.toString());

  const response = await apiClient.post<TTSResponse>(
    '/tts/generate-with-voice',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

export const getLanguages = async (): Promise<LanguagesResponse> => {
  const response = await apiClient.get<LanguagesResponse>('/tts/languages');
  return response.data;
};

