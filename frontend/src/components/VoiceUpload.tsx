import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface VoiceUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

export const VoiceUpload = ({ onFileSelect, selectedFile }: VoiceUploadProps) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('audio/')) {
        onFileSelect(file);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="voice-upload">
      <label className="block text-sm font-medium mb-2">
        Reference Audio for Voice Cloning (Optional)
      </label>
      <motion.div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        animate={{
          scale: dragActive ? 1.02 : 1,
          borderColor: dragActive ? 'var(--accent)' : 'var(--border-secondary)',
        }}
        transition={{ duration: 0.2 }}
      >
        <input
          type="file"
          accept="audio/*"
          onChange={handleChange}
          className="hidden"
          id="audio-upload"
        />
        <label
          htmlFor="audio-upload"
          className="cursor-pointer block"
        >
          <div className="text-gray-600">
            {selectedFile ? (
              <div>
                <p className="font-medium text-green-600">✓ {selectedFile.name}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Click to change file
                </p>
              </div>
            ) : (
              <div>
                <p className="mb-2">Drag and drop an audio file here, or click to select</p>
                <p className="text-xs text-gray-500">
                  Supports: WAV, MP3, OGG, etc.
                </p>
              </div>
            )}
          </div>
        </label>
      </motion.div>
      <AnimatePresence>
        {selectedFile && (
          <motion.button
            onClick={() => onFileSelect(null)}
            className="mt-2 text-sm text-red-600 hover:text-red-800"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            Remove file
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

