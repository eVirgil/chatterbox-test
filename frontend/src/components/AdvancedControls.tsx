import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AdvancedControlsProps {
  emotionIntensity: number;
  cfgWeight: number;
  onEmotionIntensityChange: (value: number) => void;
  onCfgWeightChange: (value: number) => void;
}

export const AdvancedControls = ({
  emotionIntensity,
  cfgWeight,
  onEmotionIntensityChange,
  onCfgWeightChange,
}: AdvancedControlsProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      className="border border-gray-300 rounded-md bg-white overflow-hidden"
      initial={false}
      animate={{ borderColor: isExpanded ? 'var(--accent)' : 'var(--border-secondary)' }}
      transition={{ duration: 0.2 }}
    >
      <motion.button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
        style={{ minHeight: 'auto', height: 'auto' }}
        whileHover={{ backgroundColor: 'var(--bg-secondary)' }}
        whileTap={{ scale: 0.98 }}
      >
        <span className="flex-1">Advanced Controls</span>
        <motion.svg
          className="flex-shrink-0 w-4 h-4 text-gray-500 ml-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          style={{ width: '16px', height: '16px', flexShrink: 0 }}
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </motion.button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="px-4 pb-4 pt-2 space-y-4 border-t border-gray-200"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
          <div>
            <label htmlFor="emotion" className="block text-sm font-medium mb-2">
              Emotion Intensity (Exaggeration): {emotionIntensity.toFixed(2)}
            </label>
            <input
              type="range"
              id="emotion"
              min="0"
              max="1"
              step="0.01"
              value={emotionIntensity}
              onChange={(e) => onEmotionIntensityChange(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Neutral (0.0)</span>
              <span>Intense (1.0)</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Controls the emotional expressiveness and exaggeration of the speech. Higher values create more dramatic or expressive output.
            </p>
          </div>

          <div>
            <label htmlFor="cfg-weight" className="block text-sm font-medium mb-2">
              CFG Weight (Classifier-Free Guidance): {cfgWeight.toFixed(2)}
            </label>
            <input
              type="range"
              id="cfg-weight"
              min="0"
              max="1"
              step="0.01"
              value={cfgWeight}
              onChange={(e) => onCfgWeightChange(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Low (0.0)</span>
              <span>High (1.0)</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Controls the adherence to the reference voice. Lower values (e.g., ~0.3) work better for fast-speaking styles. Higher values provide more consistent voice matching.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-800">
            <p className="font-semibold mb-1">Tips:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>For expressive/dramatic speech: Lower CFG (~0.3) + Higher Emotion (~0.7+)</li>
              <li>For fast-speaking styles: Lower CFG (~0.3)</li>
              <li>For general use: Default values (0.5, 0.5) work well</li>
            </ul>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

