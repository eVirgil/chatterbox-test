import { useRef, useEffect } from 'react';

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
    <div className="audio-player">
      <audio ref={audioRef} controls className="w-full">
        Your browser does not support the audio element.
      </audio>
    </div>
  );
};

