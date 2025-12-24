import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Zap,
  Trophy,
  Clock,
  Target
} from 'lucide-react';

// Custom hook for typing animation
const useTypingEffect = (text: string, speed: number = 50, startDelay: number = 0) => {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!text) {
      setDisplayText('');
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    setDisplayText('');

    const timer = setTimeout(() => {
      let i = 0;
      const typeInterval = setInterval(() => {
        if (i < text.length) {
          setDisplayText(prev => prev + text.charAt(i));
          i++;
        } else {
          setIsTyping(false);
          clearInterval(typeInterval);
        }
      }, speed);

      return () => clearInterval(typeInterval);
    }, startDelay);

    return () => clearTimeout(timer);
  }, [text, speed, startDelay]);

  return { displayText, isTyping };
};

// TypingText component
const TypingText = ({ text, speed = 50, startDelay = 0, className = '' }: {
  text: string;
  speed?: number;
  startDelay?: number;
  className?: string;
}) => {
  const { displayText, isTyping } = useTypingEffect(text, speed, startDelay);

  return (
    <span className={className}>
      {displayText}
      <AnimatePresence>
        {isTyping && (
          <motion.span
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 0, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="ml-0.5"
          >
            |
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

export interface TestResult {
  status: 'idle' | 'running' | 'success' | 'failure';
  passedCount: number;
  totalCount: number;
  failingTest?: {
    testNumber: number;
    input: string;
    bruteOutput: string;
    optimizedOutput: string;
    minimizedInput?: string;
  };
}

interface OutputConsoleProps {
  result: TestResult;
  onMinimize?: () => void;
  onRerun?: (input: string) => void;
}

const OutputConsole = ({ result, onMinimize, onRerun }: OutputConsoleProps) => {
  const [showInput, setShowInput] = useState(true);
  const [showDiff, setShowDiff] = useState(true);


  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadTest = () => {
    if (!result.failingTest) return;
    const content = `Input:\n${result.failingTest.input}\n\nBrute Output:\n${result.failingTest.bruteOutput}\n\nOptimized Output:\n${result.failingTest.optimizedOutput}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `failing_test_${result.failingTest.testNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderDiff = (expected: string, actual: string) => {
    const expectedLines = expected.split('\n');
    const actualLines = actual.split('\n');
    const maxLines = Math.max(expectedLines.length, actualLines.length);

    return (
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-success mb-2 font-medium font-space uppercase tracking-wider">Brute Output</div>
          <div className="bg-success/10 border border-success/30 rounded-lg p-3 font-mono text-xs overflow-x-auto">
            {expectedLines.map((line, i) => (
              <div
                key={i}
                className={line !== actualLines[i] ? 'diff-added bg-success/20 px-2 py-0.5 rounded' : 'text-success/70'}
              >
                {line || ' '}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs text-destructive mb-2 font-medium font-space uppercase tracking-wider">Optimized Output</div>
          <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 font-mono text-xs overflow-x-auto">
            {actualLines.map((line, i) => (
              <div
                key={i}
                className={line !== expectedLines[i] ? 'diff-removed bg-destructive/20 px-2 py-0.5 rounded' : 'text-destructive/70'}
              >
                {line || ' '}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="panel-section h-full flex flex-col relative group overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="panel-header relative z-10">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
          <Terminal className="w-4 h-4 text-accent animate-pulse-glow" />
          Output Console
        </h3>
        {result.failingTest && (
          <div className="flex items-center gap-1">
            <button
              onClick={downloadTest}
              className="p-1.5 rounded hover:bg-accent/20 transition-all duration-200 text-muted-foreground hover:text-accent group/download"
              title="Download test"
            >
              <Download className="w-3.5 h-3.5 transition-transform group-hover/download:translate-y-1" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4 relative z-10">
        {/* Status Banner */}
        {result.status === 'idle' && (
          <div className="text-center py-12 text-muted-foreground">
            <Terminal className="w-12 h-12 mx-auto mb-3 opacity-30 animate-pulse" />
            <p className="text-sm font-space uppercase tracking-wider">Awaiting test execution</p>
          </div>
        )}

        {result.status === 'running' && (
          <div className="flex items-center gap-3 p-4 bg-warning/10 border border-warning/50 rounded-lg animate-pulse glow-warning">
            <Zap className="w-5 h-5 text-warning animate-bounce" />
            <span className="text-sm text-warning font-space uppercase tracking-wider font-bold">
              {result.passedCount.toLocaleString()} / {result.totalCount.toLocaleString()}
            </span>
          </div>
        )}

        {result.status === 'success' && (
          <>
            <div className="flex items-center gap-3 p-4 bg-success/10 border border-success/50 rounded-lg glow-success transition-all animate-slide-in">
              <CheckCircle2 className="w-5 h-5 text-success animate-pulse" />
              <span className="text-sm text-success font-space font-bold uppercase tracking-wider">
                {result.totalCount.toLocaleString()} Tests Passed
              </span>
            </div>

            {/* Score Dashboard */}
            <div className="border border-primary/30 rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-primary/10 border-b border-primary/20">
                <h4 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
                  <Trophy className="w-4 h-4 text-accent animate-pulse-glow" />
                  Score Dashboard
                </h4>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-success/10 border border-success/30 rounded-lg">
                    <div className="text-2xl font-bold text-success font-mono">{((result.passedCount / result.totalCount) * 100).toFixed(1)}%</div>
                    <div className="text-xs text-muted-foreground font-space uppercase tracking-wider">Pass Rate</div>
                  </div>
                  <div className="text-center p-3 bg-primary/10 border border-primary/30 rounded-lg">
                    <div className="text-2xl font-bold text-primary font-mono">{result.totalCount.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground font-space uppercase tracking-wider">Total Tests</div>
                  </div>
                  <div className="text-center p-3 bg-accent/10 border border-accent/30 rounded-lg">
                    <div className="text-2xl font-bold text-accent font-mono">0</div>
                    <div className="text-xs text-muted-foreground font-space uppercase tracking-wider">Time (ms)</div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Target className="w-3.5 h-3.5" />
                    <span>0 Failed Tests</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {result.status === 'failure' && result.failingTest && (
          <>
            <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/50 rounded-lg glow-destructive animate-slide-in">
              <XCircle className="w-5 h-5 text-destructive" />
              <div className="flex-1">
                <span className="text-sm text-destructive font-space font-bold uppercase tracking-wider">
                  Test #{result.failingTest.testNumber} Failed
                </span>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {result.passedCount.toLocaleString()} / {result.totalCount.toLocaleString()} passed
                </p>
              </div>
            </div>

            {/* Score Dashboard */}
            <div className="border border-primary/30 rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-primary/10 border-b border-primary/20">
                <h4 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
                  <Trophy className="w-4 h-4 text-accent animate-pulse-glow" />
                  Score Dashboard
                </h4>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
                    <div className="text-2xl font-bold text-destructive font-mono">{((result.passedCount / result.totalCount) * 100).toFixed(1)}%</div>
                    <div className="text-xs text-muted-foreground font-space uppercase tracking-wider">Pass Rate</div>
                  </div>
                  <div className="text-center p-3 bg-primary/10 border border-primary/30 rounded-lg">
                    <div className="text-2xl font-bold text-primary font-mono">{result.totalCount.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground font-space uppercase tracking-wider">Total Tests</div>
                  </div>
                  <div className="text-center p-3 bg-accent/10 border border-accent/30 rounded-lg">
                    <div className="text-2xl font-bold text-accent font-mono">0</div>
                    <div className="text-xs text-muted-foreground font-space uppercase tracking-wider">Time (ms)</div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Target className="w-3.5 h-3.5" />
                    <span>{(result.totalCount - result.passedCount).toLocaleString()} Failed Tests</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Failing Input */}
            <div className="border border-primary/30 rounded-lg overflow-hidden">
              <button
                onClick={() => setShowInput(!showInput)}
                className="w-full flex items-center gap-2 text-sm font-medium text-foreground px-4 py-2 bg-primary/10 hover:bg-primary/20 transition-colors group/section"
              >
                {showInput ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                <Terminal className="w-3.5 h-3.5 text-primary" />
                Failing Input
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyToClipboard(result.failingTest!.input);
                  }}
                  className="p-1 rounded hover:bg-primary/30 transition-colors text-primary ml-auto opacity-70 group-hover/section:opacity-100"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </button>
              {showInput && (
                <div className="bg-card/50 border-t border-primary/20 p-3 font-mono text-xs whitespace-pre-wrap animate-slide-in">
                  <TypingText
                    text={result.failingTest.input}
                    speed={20}
                    startDelay={300}
                    className="text-accent"
                  />
                </div>
              )}
            </div>

            {/* Output Diff */}
            <div className="border border-primary/30 rounded-lg overflow-hidden">
              <button
                onClick={() => setShowDiff(!showDiff)}
                className="w-full flex items-center gap-2 text-sm font-medium text-foreground px-4 py-2 bg-primary/10 hover:bg-primary/20 transition-colors"
              >
                {showDiff ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Output Comparison
              </button>
              {showDiff && (
                <div className="p-4 bg-card/50 border-t border-primary/20 animate-slide-in">
                  {renderDiff(result.failingTest.bruteOutput, result.failingTest.optimizedOutput)}
                </div>
              )}
            </div>

            {/* Minimized input and Retest removed — use global Launch Test to rerun when needed */}
          </>
        )}
      </div>
    </div>
  );
};

export default OutputConsole;
