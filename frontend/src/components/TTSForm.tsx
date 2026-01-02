import { useState, useEffect } from 'react';
import { getLanguages, generateTTS, generateWithVoice } from '../services/api';
import { VoiceUpload } from './VoiceUpload';
import type { TTSResponse } from '../types';

interface TTSFormProps {
  onAudioGenerated: (response: TTSResponse) => void;
}

export const TTSForm = ({ onAudioGenerated }: TTSFormProps) => {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en');
  const [emotionIntensity, setEmotionIntensity] = useState(0.5);
  const [languages, setLanguages] = useState<string[]>([]);
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await getLanguages();
        setLanguages(response.languages);
      } catch (err) {
        console.error('Failed to fetch languages:', err);
        setLanguages(['en']); // Fallback to English
      }
    };
    fetchLanguages();
  }, []);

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
          language,
          emotionIntensity,
          voiceFile
        );
      } else {
        // Basic TTS
        response = await generateTTS({
          text,
          language,
          emotion_intensity: emotionIntensity,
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
          placeholder="Enter text to convert to speech..."
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="language" className="block text-sm font-medium mb-2">
            Language
          </label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="emotion" className="block text-sm font-medium mb-2">
            Emotion Intensity: {emotionIntensity.toFixed(2)}
          </label>
          <input
            type="range"
            id="emotion"
            min="0"
            max="1"
            step="0.01"
            value={emotionIntensity}
            onChange={(e) => setEmotionIntensity(parseFloat(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Neutral (0.0)</span>
            <span>Intense (1.0)</span>
          </div>
        </div>
      </div>

      <VoiceUpload onFileSelect={setVoiceFile} selectedFile={voiceFile} />

      {error && (
        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !text.trim()}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Generating...' : 'Generate Speech'}
      </button>
    </form>
  );
};

