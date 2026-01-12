export interface TTSRequest {
  text: string;
  model_type?: string;
  language?: string;
  emotion_intensity?: number;
  cfg_weight?: number;
}

export interface TTSResponse {
  audio_base64: string;
  format: string;
  sample_rate: number;
}

export interface LanguagesResponse {
  languages: string[];
}

export interface ModelInfo {
  id: string;
  name: string;
  description: string;
  languages: string[];
}

export interface ModelsResponse {
  models: ModelInfo[];
}

export interface AudioSample {
  filename: string;
  display_name: string;
  url: string;
}

export interface AudioSamplesResponse {
  samples: AudioSample[];
}

