import axios from 'axios';
import type { TTSRequest, TTSResponse, LanguagesResponse, ModelsResponse, AudioSamplesResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
        error.message = 'Cannot connect to the backend server. Please ensure the backend is running on http://localhost:8000';
      }
    }
    return Promise.reject(error);
  }
);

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

export const getAudioSamples = async (): Promise<AudioSamplesResponse> => {
  const response = await apiClient.get<AudioSamplesResponse>('/tts/audio-samples');
  return response.data;
};

export const getAudioSampleUrl = (filename: string): string => {
  return `${API_BASE_URL}/tts/audio-samples/${filename}`;
};

