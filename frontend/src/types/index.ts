export interface TTSRequest {
  text: string;
  language?: string;
  emotion_intensity?: number;
}

export interface TTSResponse {
  audio_base64: string;
  format: string;
  sample_rate: number;
}

export interface LanguagesResponse {
  languages: string[];
}

