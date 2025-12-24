import Editor from '@monaco-editor/react';
import { Copy, RotateCcw, FileCode2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface CodeEditorProps {
  title: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  status?: 'idle' | 'running' | 'success' | 'error';
  language?: string;
  height?: string;
  disabled?: boolean;
  accent?: 'primary' | 'accent' | 'destructive' | 'success';
}

const CodeEditor = ({
  title,
  icon,
  value,
  onChange,
  status = 'idle',
  language = 'cpp',
  height = '300px',
  disabled = false,
  accent,
}: CodeEditorProps) => {
  const [zoom, setZoom] = useState(100);
  const [lang, setLang] = useState<string>(language);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
  };

  const handleReset = () => {
    onChange('');
  };

  const statusClasses = {
    idle: 'status-dot-idle',
    running: 'status-dot-running',
    success: 'status-dot-success',
    error: 'status-dot-error',
  };

  const accentClass = accent
    ? accent === 'destructive'
      ? 'border-l-4 border-l-destructive'
      : accent === 'success'
      ? 'border-l-4 border-l-success'
      : accent === 'accent'
      ? 'border-l-4 border-l-accent'
      : 'border-l-4 border-l-primary'
    : '';

  const headerAccentBg = accent
    ? accent === 'destructive'
      ? 'bg-destructive/10'
      : accent === 'success'
      ? 'bg-success/10'
      : accent === 'accent'
      ? 'bg-accent/10'
      : 'bg-primary/10'
    : 'bg-card';

  return (
    <>
      <div className="editor-panel flex flex-col h-full relative group overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className={`editor-header ${headerAccentBg} ${accentClass} transition-all duration-300 relative z-10`}>
        <div className="editor-title">
          <span className={`status-dot ${statusClasses[status]}`} />
          {icon || <FileCode2 className="w-4 h-4 text-primary" />}
          <span className="font-tech tracking-widest uppercase">{title}</span>
          {status === 'running' && <Zap className="w-3.5 h-3.5 text-warning animate-pulse ml-2" />}
        </div>
        <div className="flex items-center gap-2">
          <motion.select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="text-xs px-3 py-1.5 rounded border border-primary/50 bg-card text-foreground hover:border-primary hover:bg-card/80 transition-all font-space uppercase tracking-wide cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary shadow-md"
            title="Language"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="python">Python</option>
          </motion.select>

          <div className="w-px h-4 bg-border mx-1"></div>
          <motion.button
            onClick={handleCopy}
            className="p-1.5 rounded hover:bg-primary/20 transition-all duration-200 text-muted-foreground hover:text-primary group/copy relative"
            title="Copy code"
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
          >
            <Copy className="w-3.5 h-3.5 transition-transform group-hover/copy:scale-110" />
          </motion.button>
          <motion.button
            onClick={handleReset}
            className="p-1.5 rounded hover:bg-destructive/20 transition-all duration-200 text-muted-foreground hover:text-destructive group/reset relative"
            title="Clear code"
            whileHover={{ scale: 1.1, rotate: -5 }}
            whileTap={{ scale: 0.9 }}
            animate={status === 'running' ? { rotate: 360 } : {}}
            transition={{ duration: 2, repeat: status === 'running' ? Infinity : 0, ease: 'linear' }}
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform group-hover/reset:rotate-180 duration-300" />
          </motion.button>
        </div>
      </div>

      <div className="flex-1 min-h-0 relative z-10">
        <Editor
          height={height}
          language={language}
          value={value}
          onChange={(val) => onChange(val || '')}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: Math.round(13 * (zoom / 100)),
            fontFamily: "'Fira Code', 'JetBrains Mono', monospace",
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'off',
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            contextmenu: false,
            glyphMargin: false,
            folding: true,
            lineDecorationsWidth: 0,
            readOnly: disabled,
          }}
        />
        
        {/* Frozen overlay when disabled */}
        {disabled && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center z-20 rounded-sm">
            <div className="text-center">
              <p className="text-sm font-space text-primary uppercase tracking-widest">FROZEN</p>
              <p className="text-xs text-muted-foreground">Exact match mode active</p>
            </div>
          </div>
        )}
      </div>


      </div>
    </>
  );
};

export default CodeEditor;
