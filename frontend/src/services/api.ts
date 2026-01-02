import axios from 'axios';
import type { TTSRequest, TTSResponse, LanguagesResponse, ModelsResponse } from '../types';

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
  modelType: string,
  language: string,
  emotionIntensity: number,
  cfgWeight: number,
  audioFile: File
): Promise<TTSResponse> => {
  const formData = new FormData();
  formData.append('audio_file', audioFile);
  formData.append('text', text);
  formData.append('model_type', modelType);
  formData.append('language', language);
  formData.append('emotion_intensity', emotionIntensity.toString());
  formData.append('cfg_weight', cfgWeight.toString());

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

export const getLanguages = async (modelType: string = 'multilingual'): Promise<LanguagesResponse> => {
  const response = await apiClient.get<LanguagesResponse>('/tts/languages', {
    params: { model_type: modelType }
  });
  return response.data;
};

export const getModels = async (): Promise<ModelsResponse> => {
  const response = await apiClient.get<ModelsResponse>('/tts/models');
  return response.data;
};

