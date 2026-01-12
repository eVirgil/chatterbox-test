import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAudioSamples, getAudioSampleUrl } from '../services/api';
import type { AudioSample } from '../types';

interface AudioSampleSelectorProps {
  onSampleSelect: (filename: string | null) => void;
  selectedSample: string | null;
}

export const AudioSampleSelector = ({ onSampleSelect, selectedSample }: AudioSampleSelectorProps) => {
  const [samples, setSamples] = useState<AudioSample[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewingSample, setPreviewingSample] = useState<string | null>(null);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});

  useEffect(() => {
    const fetchSamples = async () => {
      try {
        const response = await getAudioSamples();
        setSamples(response.samples);
      } catch (err) {
        console.error('Failed to fetch audio samples:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSamples();
  }, []);

  const handlePreview = (sample: AudioSample) => {
    const audio = audioRefs.current[sample.filename];
    if (audio) {
      if (previewingSample === sample.filename) {
        // Stop preview
        audio.pause();
        audio.currentTime = 0;
        setPreviewingSample(null);
      } else {
        // Stop any currently playing audio
        Object.values(audioRefs.current).forEach(a => {
          if (a) {
            a.pause();
            a.currentTime = 0;
          }
        });
        // Start new preview
        audio.play();
        setPreviewingSample(sample.filename);
      }
    }
  };

  const handleAudioEnded = (filename: string) => {
    setPreviewingSample(null);
  };

  const handleSelect = (filename: string) => {
    if (selectedSample === filename) {
      onSampleSelect(null);
    } else {
      onSampleSelect(filename);
    }
  };

  if (loading) {
    return (
      <div className="voice-samples">
        <label className="block text-sm font-medium mb-2">
          Reference Audio for Voice Cloning (Optional)
        </label>
        <div className="text-center py-4 text-gray-500">
          Loading audio samples...
        </div>
      </div>
    );
  }

  if (samples.length === 0) {
    return (
      <div className="voice-samples">
        <label className="block text-sm font-medium mb-2">
          Reference Audio for Voice Cloning (Optional)
        </label>
        <div className="text-center py-4 text-gray-500">
          No audio samples available
        </div>
      </div>
    );
  }

  return (
    <div className="voice-samples">
      <label className="block text-sm font-medium mb-2">
        Reference Audio for Voice Cloning (Optional)
      </label>
      <div className="text-xs text-gray-600 mb-2">
        Select a sample below or upload your own file
      </div>
      <div className="border border-gray-300 rounded-md overflow-hidden">
        <div className="grid grid-cols-2 gap-1 p-1 max-h-32 overflow-y-auto">
          {samples.map((sample) => {
            const isSelected = selectedSample === sample.filename;
            const isPreviewing = previewingSample === sample.filename;
            
            return (
              <motion.div
                key={sample.filename}
                className={`border rounded p-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                }`}
                onClick={() => handleSelect(sample.filename)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-xs truncate">
                      {sample.display_name}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {sample.filename}
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreview(sample);
                      }}
                      className={`px-1.5 py-0.5 text-xs rounded transition-colors ${
                        isPreviewing
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      title={isPreviewing ? 'Stop preview' : 'Preview'}
                    >
                      {isPreviewing ? '⏸' : '▶'}
                    </button>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 text-xs bg-blue-600 text-white rounded">
                        ✓
                      </span>
                    )}
                  </div>
                </div>
                <audio
                  ref={(el) => {
                    audioRefs.current[sample.filename] = el;
                  }}
                  src={getAudioSampleUrl(sample.filename)}
                  onEnded={() => handleAudioEnded(sample.filename)}
                  preload="metadata"
                  className="hidden"
                />
              </motion.div>
            );
          })}
        </div>
      </div>
      <AnimatePresence>
        {selectedSample && (
          <motion.div
            className="mt-2 p-1.5 bg-blue-50 border border-blue-200 rounded text-xs"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
          <div className="flex items-center justify-between">
            <span className="text-blue-700">
              Selected: <strong>{samples.find(s => s.filename === selectedSample)?.display_name}</strong>
            </span>
            <button
              onClick={() => onSampleSelect(null)}
              className="text-red-600 hover:text-red-800 text-xs"
            >
              Clear
            </button>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

