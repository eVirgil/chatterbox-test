import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLanguages, generateTTS, generateWithVoice, getModels, getAudioSampleUrl } from '../services/api';
import { VoiceUpload } from './VoiceUpload';
import { AudioSampleSelector } from './AudioSampleSelector';
import { AdvancedControls } from './AdvancedControls';
import type { TTSResponse, ModelInfo } from '../types';

interface TTSFormProps {
  onAudioGenerated: (response: TTSResponse) => void;
}

export const TTSForm = ({ onAudioGenerated }: TTSFormProps) => {
  const [text, setText] = useState('');
  const [modelType, setModelType] = useState('regular');
  const [language, setLanguage] = useState('en');
  const [emotionIntensity, setEmotionIntensity] = useState(0.5);
  const [cfgWeight, setCfgWeight] = useState(0.5);
  const [languages, setLanguages] = useState<string[]>(['en']);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [selectedModel, setSelectedModel] = useState<ModelInfo | null>(null);
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await getModels();
        if (response.models && response.models.length > 0) {
          setModels(response.models);
          const defaultModel = response.models.find(m => m.id === 'regular') || response.models[0];
          setSelectedModel(defaultModel);
          setModelType(defaultModel.id);
        } else {
          console.error('No models returned from API');
          setError('Failed to load models. Please refresh the page.');
        }
      } catch (err: any) {
        console.error('Failed to fetch models:', err);
        setError(err.response?.data?.detail || err.message || 'Failed to load models. Please check if the backend server is running.');
      }
    };
    fetchModels();
  }, []);

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await getLanguages(modelType);
        setLanguages(response.languages);
        // Reset language to first available if current is not available
        if (!response.languages.includes(language)) {
          setLanguage(response.languages[0] || 'en');
        }
      } catch (err) {
        console.error('Failed to fetch languages:', err);
        setLanguages(['en']); // Fallback to English
      }
    };
    if (modelType) {
      fetchLanguages();
    }
  }, [modelType]);

  useEffect(() => {
    const model = models.find(m => m.id === modelType);
    if (model) {
      setSelectedModel(model);
    }
  }, [modelType, models]);

  const handleSampleSelect = async (filename: string | null) => {
    setSelectedSample(filename);
    
    // If a sample is selected, fetch it and convert to File
    if (filename) {
      // Clear uploaded file when sample is selected
      setVoiceFile(null);
      try {
        const url = getAudioSampleUrl(filename);
        const response = await fetch(url);
        const blob = await response.blob();
        const file = new File([blob], filename, { type: blob.type });
        setVoiceFile(file);
      } catch (err) {
        console.error('Failed to load audio sample:', err);
        setError('Failed to load selected audio sample');
        setSelectedSample(null);
      }
    } else {
      // Clear voice file when sample is cleared
      setVoiceFile(null);
    }
  };

  const handleFileSelect = (file: File | null) => {
    setVoiceFile(file);
    // Clear selected sample when file is uploaded
    if (file) {
      setSelectedSample(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let response: TTSResponse;

      if (voiceFile) {
        // Voice cloning
        response = await generateWithVoice(
          text,
          modelType,
          language,
          emotionIntensity,
          cfgWeight,
          voiceFile
        );
      } else {
        // Basic TTS
        response = await generateTTS({
          text,
          model_type: modelType,
          language,
          emotion_intensity: emotionIntensity,
          cfg_weight: cfgWeight,
        });
      }

      onAudioGenerated(response);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to generate speech');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="text" className="block text-sm font-medium mb-2">
          Text to Convert
        </label>
        <textarea
          id="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={modelType === 'turbo' ? 'Enter text to convert to speech. Use [laugh], [chuckle], [cough] for paralinguistic tags...' : 'Enter text to convert to speech...'}
          required
        />
        {modelType === 'turbo' && (
          <p className="text-xs text-gray-600 mt-1">
            Tip: Use paralinguistic tags like [laugh], [chuckle], [cough] in your text for more expressive speech.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="model-type" className="block text-sm font-medium mb-2">
          Model Type
        </label>
        {models.length > 0 ? (
          <>
            <select
              id="model-type"
              value={modelType}
              onChange={(e) => setModelType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
            {selectedModel && (
              <p className="text-xs text-gray-600 mt-1">
                {selectedModel.description}
              </p>
            )}
          </>
        ) : (
          <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500">
            Loading models...
          </div>
        )}
      </div>

      <div>
        <label htmlFor="language" className="block text-sm font-medium mb-2">
          Language
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={modelType !== 'multilingual' && languages.length === 1}
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang.toUpperCase()}
            </option>
          ))}
        </select>
        {modelType !== 'multilingual' && (
          <p className="text-xs text-gray-600 mt-1">
            This model only supports English.
          </p>
        )}
      </div>

      <AdvancedControls
        emotionIntensity={emotionIntensity}
        cfgWeight={cfgWeight}
        onEmotionIntensityChange={setEmotionIntensity}
        onCfgWeightChange={setCfgWeight}
      />

      <AudioSampleSelector 
        onSampleSelect={handleSampleSelect} 
        selectedSample={selectedSample} 
      />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Or upload your own</span>
        </div>
      </div>

      <VoiceUpload onFileSelect={handleFileSelect} selectedFile={voiceFile} />

      <AnimatePresence>
        {error && (
          <motion.div
            className="p-3 bg-red-100 border border-red-400 text-red-700 rounded"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={loading || !text.trim()}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        whileHover={{ scale: loading || !text.trim() ? 1 : 1.02 }}
        whileTap={{ scale: loading || !text.trim() ? 1 : 0.98 }}
        transition={{ duration: 0.2 }}
      >
        {loading ? 'Generating...' : 'Generate Speech'}
      </motion.button>
    </form>
  );
};

