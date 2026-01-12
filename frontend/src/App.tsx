import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './contexts/ThemeContext';
import { TTSForm } from './components/TTSForm';
import { AudioPlayer } from './components/AudioPlayer';
import { ThemeToggle } from './components/ThemeToggle';
import type { TTSResponse } from './types';

function App() {
  const [audioResponse, setAudioResponse] = useState<TTSResponse | null>(null);

  const handleAudioGenerated = (response: TTSResponse) => {
    setAudioResponse(response);
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <motion.header
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex justify-end mb-4">
              <ThemeToggle />
            </div>
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Chatterbox TTS
              </h1>
              <p className="text-gray-600">
                Text-to-Speech with Emotion Control and Voice Cloning
              </p>
            </div>
          </motion.header>

          <motion.main
            className="bg-white rounded-lg shadow-lg p-6 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <TTSForm onAudioGenerated={handleAudioGenerated} />
          </motion.main>

          <AnimatePresence mode="wait">
            {audioResponse && (
              <motion.div
                className="bg-white rounded-lg shadow-lg p-6"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-xl font-semibold mb-4">Generated Audio</h2>
                <AudioPlayer
                  audioBase64={audioResponse.audio_base64}
                  sampleRate={audioResponse.sample_rate}
                />
                <div className="mt-4 text-sm text-gray-500">
                  Format: {audioResponse.format.toUpperCase()} | 
                  Sample Rate: {audioResponse.sample_rate} Hz
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;

