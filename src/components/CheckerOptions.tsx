import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Code, Equal, ListChecks } from 'lucide-react';

type CheckerMode = 'exact' | 'multiAnswer' | 'custom';

interface CheckerOptionsProps {
  mode: CheckerMode;
  onModeChange: (mode: CheckerMode) => void;
}

const CheckerOptions = ({ mode, onModeChange }: CheckerOptionsProps) => {
  const modes: { value: CheckerMode; label: string; icon: React.ReactNode; description: string; color: string }[] = [
    {
      value: 'exact',
      label: 'Exact Match',
      icon: <Equal className="w-4 h-4" />,
      description: 'Output must match exactly',
      color: 'primary'
    },
    {
      value: 'multiAnswer',
      label: 'Multiple Valid',
      icon: <ListChecks className="w-4 h-4" />,
      description: 'Multiple correct answers allowed',
      color: 'accent'
    },
    {
      value: 'custom',
      label: 'Custom Checker',
      icon: <Code className="w-4 h-4" />,
      description: 'Write your own validation logic',
      color: 'success'
    },
  ];

  return (
    <div className="space-y-3">
      <motion.label
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-xs text-muted-foreground flex items-center gap-1.5"
      >
        <CheckSquare className="w-3.5 h-3.5" />
        Checker Mode
      </motion.label>
      <div className="grid grid-cols-1 gap-2">
        {modes.map(({ value, label, icon, description, color }, index) => (
          <motion.button
            key={value}
            onClick={() => onModeChange(value)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative p-4 rounded-xl border-2 text-left transition-all duration-300 overflow-hidden ${
              mode === value
                ? `border-${color} bg-${color}/5 text-foreground shadow-lg`
                : 'border-white/10 bg-white/5 hover:border-white/20 text-muted-foreground hover:bg-white/10'
            }`}
            whileHover={{
              scale: 1.02,
              y: -2,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Background glow for active mode */}
            {mode === value && (
              <motion.div
                layoutId="activeBackground"
                className={`absolute inset-0 bg-gradient-to-br from-${color}/10 via-${color}/5 to-transparent rounded-xl`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            )}

            {/* Animated border glow */}
            <motion.div
              className={`absolute inset-0 rounded-xl ${
                mode === value
                  ? `bg-gradient-to-r from-${color}/20 via-transparent to-${color}/20`
                  : 'bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0'
              }`}
              animate={mode === value ? { opacity: [0.3, 0.6, 0.3] } : {}}
              transition={{ duration: 2, repeat: mode === value ? Infinity : 0, ease: 'easeInOut' }}
            />

            <div className="relative z-10 flex items-center gap-3">
              <motion.div
                className={`p-2 rounded-lg ${
                  mode === value
                    ? `bg-${color} text-${color}-foreground`
                    : 'bg-white/10 text-muted-foreground'
                }`}
                animate={mode === value ? { rotate: [0, 5, -5, 0] } : {}}
                transition={{ duration: 0.5, repeat: mode === value ? Infinity : 0, repeatDelay: 2 }}
              >
                {icon}
              </motion.div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-sm font-tech font-bold uppercase tracking-wider ${
                    mode === value ? `text-${color}` : ''
                  }`}>
                    {label}
                  </span>
                  {mode === value && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`w-2 h-2 bg-${color} rounded-full`}
                    />
                  )}
                </div>
                <p className="text-xs text-muted-foreground leading-tight">{description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default CheckerOptions;
