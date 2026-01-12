import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface AudioPlayerProps {
  audioBase64: string | null;
  sampleRate?: number;
}

export const AudioPlayer = ({ audioBase64, sampleRate = 24000 }: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioBase64 && audioRef.current) {
      // Convert base64 to blob URL
      const audioBytes = Uint8Array.from(atob(audioBase64), c => c.charCodeAt(0));
      const blob = new Blob([audioBytes], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      
      audioRef.current.src = url;
      
      // Cleanup
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [audioBase64]);

  if (!audioBase64) {
    return null;
  }

  return (
    <motion.div
      className="audio-player"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <audio ref={audioRef} controls className="w-full">
        Your browser does not support the audio element.
      </audio>
    </motion.div>
  );
};

