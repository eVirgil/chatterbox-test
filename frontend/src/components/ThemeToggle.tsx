import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const buttonClass = (isActive: boolean) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-white text-gray-900 shadow-sm'
        : 'text-gray-600 hover:text-gray-900'
    }`;

  return (
    <motion.div
      className="flex items-center gap-2 bg-gray-200 rounded-lg p-1"
      style={{ backgroundColor: 'var(--border-primary)' }}
      initial={false}
    >
      <motion.button
        onClick={() => setTheme('light')}
        className={buttonClass(theme === 'light')}
        style={{
          backgroundColor: theme === 'light' ? 'var(--bg-primary)' : 'transparent',
          color: theme === 'light' ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Light
      </motion.button>
      <motion.button
        onClick={() => setTheme('dark')}
        className={buttonClass(theme === 'dark')}
        style={{
          backgroundColor: theme === 'dark' ? 'var(--bg-primary)' : 'transparent',
          color: theme === 'dark' ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Dark
      </motion.button>
      <motion.button
        onClick={() => setTheme('system')}
        className={buttonClass(theme === 'system')}
        style={{
          backgroundColor: theme === 'system' ? 'var(--bg-primary)' : 'transparent',
          color: theme === 'system' ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        System
      </motion.button>
    </motion.div>
  );
};

