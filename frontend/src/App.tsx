import { useState } from 'react';
import { TTSForm } from './components/TTSForm';
import { AudioPlayer } from './components/AudioPlayer';
import type { TTSResponse } from './types';

function App() {
  const [audioResponse, setAudioResponse] = useState<TTSResponse | null>(null);

  const handleAudioGenerated = (response: TTSResponse) => {
    setAudioResponse(response);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Chatterbox TTS
          </h1>
          <p className="text-gray-600">
            Text-to-Speech with Emotion Control and Voice Cloning
          </p>
        </header>

        <main className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <TTSForm onAudioGenerated={handleAudioGenerated} />
        </main>

        {audioResponse && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Generated Audio</h2>
            <AudioPlayer
              audioBase64={audioResponse.audio_base64}
              sampleRate={audioResponse.sample_rate}
            />
            <div className="mt-4 text-sm text-gray-500">
              Format: {audioResponse.format.toUpperCase()} | 
              Sample Rate: {audioResponse.sample_rate} Hz
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

