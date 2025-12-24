import { useState, useCallback, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import CodeEditor from '@/components/CodeEditor';
import GeneratorPanel from '@/components/GeneratorPanel';
import InputPreview from '@/components/InputPreview';
import OutputConsole, { TestResult } from '@/components/OutputConsole';
import CheckerOptions from '@/components/CheckerOptions';
import InputGeneratorPanel from '@/components/InputGeneratorPanel';
import { Bug, Rocket, CheckCircle, ChevronDown, ChevronUp, Cpu } from 'lucide-react';

const BRUTE_TEMPLATE = `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    
    // Read input
    int n;
    cin >> n;
    
    // Brute force solution
    // ...
    
    return 0;
}`;

const OPTIMIZED_TEMPLATE = `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    
    // Read input
    int n;
    cin >> n;
    
    // Optimized solution
    // ...
    
    return 0;
}`;

const CHECKER_TEMPLATE = `// Custom checker (optional)
// Return true if outputs are considered equal

bool check(const string& input, 
           const string& bruteOutput, 
           const string& optOutput) {
    return bruteOutput == optOutput;
}`;

type CheckerMode = 'exact' | 'multiAnswer' | 'custom';

const Index = () => {
  // Editor states
  const [bruteCode, setBruteCode] = useState(BRUTE_TEMPLATE);
  const [optimizedCode, setOptimizedCode] = useState(OPTIMIZED_TEMPLATE);
  const [checkerCode, setCheckerCode] = useState(CHECKER_TEMPLATE);
  const [checkerMode, setCheckerMode] = useState<CheckerMode>('exact');

  // Input state
  const [currentInput, setCurrentInput] = useState('');

  // Test queue state
  const [testQueue, setTestQueue] = useState<any[]>([]);

  // Pre-generated test cases
  const [preGeneratedTests, setPreGeneratedTests] = useState<string[]>([]);

  // Generator ref
  const generatorRef = useRef<any>(null);

  // Test states
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTest, setCurrentTest] = useState(0);
  const [totalTests, setTotalTests] = useState(0);
  const [selectedTestCount, setSelectedTestCount] = useState(1000);

  // Result state
  const [result, setResult] = useState<TestResult>({
    status: 'idle',
    passedCount: 0,
    totalCount: 0,
  });

  // UI state for collapsible panels
  const [isCheckerCollapsed, setIsCheckerCollapsed] = useState(false);
  const [isGeneratorCollapsed, setIsGeneratorCollapsed] = useState(false);

  const handleGenerate = useCallback((input: string) => {
    setCurrentInput(input);
  }, []);

  const handleRun = useCallback(() => {
    setIsRunning(true);
    setTotalTests(selectedTestCount);
    setCurrentTest(0);
    setProgress(0);

    // Generate first test input
    const firstInput = generatorRef.current?.generate?.() || currentInput;
    setCurrentInput(firstInput);

    setResult({
      status: 'running',
      passedCount: 0,
      totalCount: selectedTestCount,
    });

    // Simulate stress test progress with new inputs each iteration
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 50) + 10;
      if (current >= selectedTestCount) {
        current = selectedTestCount;
        clearInterval(interval);

        // Simulate random success/failure
        const shouldFail = Math.random() < 0.3;
        if (shouldFail) {
          const failAt = Math.floor(Math.random() * selectedTestCount) + 1;
          // Generate a failing test input
          const failingInput = generatorRef.current?.generate?.() || currentInput;
          setCurrentInput(failingInput);

          setResult({
            status: 'failure',
            passedCount: failAt - 1,
            totalCount: selectedTestCount,
            failingTest: {
              testNumber: failAt,
              input: failingInput || '5\n3 1 4 1 5',
              bruteOutput: '14',
              optimizedOutput: '15',
              minimizedInput: '2\n1 2',
            },
          });
        } else {
          setResult({
            status: 'success',
            passedCount: selectedTestCount,
            totalCount: selectedTestCount,
          });
        }
        setIsRunning(false);
      } else {
        // Generate new input for each test iteration
        const newInput = generatorRef.current?.generate?.() || currentInput;
        setCurrentInput(newInput);
      }

      setCurrentTest(current);
      setProgress((current / selectedTestCount) * 100);
    }, 50);
  }, [currentInput, selectedTestCount]);

  const handleStop = useCallback(() => {
    setIsRunning(false);
    setResult((prev) => ({
      ...prev,
      status: 'idle',
    }));
  }, []);

  const handleMinimize = useCallback(() => {
    // Trigger minimization
    console.log('Minimizing failing input...');
  }, []);

  const handleRerun = useCallback((input: string) => {
    setCurrentInput(input);
    console.log('Re-running with input:', input);
  }, []);

  const handleGenerateAll = useCallback((testCases: string[]) => {
    setPreGeneratedTests(testCases);

    // Create a downloadable file with all test cases
    const content = testCases.map((testCase, idx) =>
      `=== Test Case ${idx + 1} ===\n${testCase}\n`
    ).join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated_test_cases_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    console.log('Generated test cases:', testCases);
  }, []);

  return (
    <>
      <Helmet>
        <title>StressLab - Competitive Programming Stress Testing Tool</title>
        <meta 
          name="description" 
          content="Professional stress testing and debugging tool for competitive programmers. Test your solutions against brute force, find edge cases automatically." 
        />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col relative">
        {/* Animated background elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          {/* Circuit nodes */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className="absolute top-20 left-10 w-4 h-4 bg-primary rounded-full"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.6, 0.3, 0.6]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1
            }}
            className="absolute top-40 left-32 w-3 h-3 bg-accent rounded-full"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 2
            }}
            className="absolute bottom-40 right-20 w-5 h-5 bg-success rounded-full"
          />
          <motion.div
            animate={{
              scale: [1.1, 1, 1.1],
              opacity: [0.5, 0.2, 0.5]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.5
            }}
            className="absolute top-1/2 left-1/2 w-3 h-3 bg-warning rounded-full"
          />

          {/* Gradient orbs */}
          <div className="absolute top-20 left-10 w-96 h-96 bg-primary/3 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-40 right-20 w-80 h-80 bg-accent/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-success/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <Header />

        <main className="flex-1 p-4 pb-28 flex flex-col gap-4 overflow-hidden relative z-10">


          {/* Row 1: Brute Force and Optimized Code - Balanced Height */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 gap-4 flex-1 min-h-[300px]"
          >
            <motion.div
              className="glass-panel rounded-xl overflow-hidden border-glow floating"
            >
              <CodeEditor
                title="Brute Force"
                icon={<Bug className="w-4 h-4 text-accent" />}
                accent="primary"
                value={bruteCode}
                onChange={setBruteCode}
                status={isRunning ? 'running' : 'idle'}
                height="100%"
              />
            </motion.div>

            <motion.div
              className="glass-panel rounded-xl overflow-hidden border-glow floating"
            >
              <CodeEditor
                title="Optimized Solution"
                icon={<Rocket className="w-4 h-4 text-accent" />}
                accent="accent"
                value={optimizedCode}
                onChange={setOptimizedCode}
                status={isRunning ? 'running' : result.status === 'success' ? 'success' : result.status === 'failure' ? 'error' : 'idle'}
                height="100%"
              />
            </motion.div>
          </motion.div>

          {/* Collapsible Checker Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel rounded-xl overflow-hidden border-glow floating"
          >
            <motion.button
              onClick={() => setIsCheckerCollapsed(!isCheckerCollapsed)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-success" />
                <span className="text-sm font-tech uppercase tracking-wider text-foreground">Custom Checker</span>
              </div>
              <motion.div
                animate={{ rotate: isCheckerCollapsed ? 0 : 180 }}
                transition={{ duration: 0.2 }}
              >
                {isCheckerCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </motion.div>
            </motion.button>

            <AnimatePresence>
              {!isCheckerCollapsed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="border-t border-white/10"
                >
                  <div className="grid grid-cols-3 gap-4 p-4">
                    {/* Checker code editor */}
                    <div className="col-span-2">
                      <CodeEditor
                        title=""
                        value={checkerCode}
                        onChange={setCheckerCode}
                        disabled={checkerMode === 'exact'}
                        height="200px"
                      />
                    </div>

                    {/* Checker mode options */}
                    <div className="flex flex-col gap-3">
                      <CheckerOptions mode={checkerMode} onModeChange={setCheckerMode} />
                      {checkerMode === 'exact' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="p-3 glass rounded-lg border border-primary/30"
                        >
                          <p className="text-xs text-primary font-space text-center uppercase tracking-wider">CHECKER FROZEN</p>
                          <p className="text-[10px] text-muted-foreground text-center">Exact match mode</p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Collapsible Generator & Output Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-4 flex-1 min-h-[220px]"
          >
            {/* Input Generator Panel */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="glass-panel rounded-xl overflow-hidden border-glow floating"
            >
              <InputGeneratorPanel onGenerateAll={handleGenerateAll} />
            </motion.div>

            {/* Output Console */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="glass-panel rounded-xl overflow-hidden border-glow floating"
            >
              <OutputConsole
                result={result}
                onMinimize={handleMinimize}
                onRerun={handleRerun}
              />
            </motion.div>
          </motion.div>
        </main>

        {/* Global Footer - persistent launch & progress */}
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed left-0 right-0 bottom-0 z-50 glass-panel border-t border-primary/30 px-4 py-3 floating"
        >
          <div className="max-w-6xl mx-auto flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="text-xs text-secondary font-space uppercase tracking-wider">Stress Test Progress</div>
                <div className="text-xs font-mono text-primary font-bold">{isRunning ? `${currentTest.toLocaleString()} / ${totalTests.toLocaleString()}` : `${selectedTestCount.toLocaleString()} tests ready`}</div>
              </div>
              <div className="mt-2 h-2 rounded-full glass overflow-hidden border border-primary/20">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-accent progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${isRunning ? progress : 0}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>
            </div>

            <div className="w-56 flex items-center gap-3">
              <motion.button
                onClick={() => {
                  if (isRunning) handleStop();
                  else handleRun();
                }}
                className={`w-full py-2 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 font-space uppercase tracking-wider border-glow ${
                  isRunning
                    ? 'bg-destructive text-destructive-foreground border-destructive/50'
                    : 'bg-gradient-to-r from-primary via-primary to-accent text-primary-foreground border-primary/50'
                }`}
                whileHover={{
                  scale: 1.05,
                  boxShadow: isRunning
                    ? '0 0 20px rgba(239, 68, 68, 0.5)'
                    : '0 0 20px rgba(0, 198, 255, 0.8), 0 0 40px rgba(0, 198, 255, 0.4)'
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <motion.div
                  animate={isRunning ? { rotate: 360 } : {}}
                  transition={{ duration: 1, repeat: isRunning ? Infinity : 0, ease: 'linear' }}
                >
                  {isRunning ? '⏹️' : '🚀'}
                </motion.div>
                {isRunning ? 'STOP' : 'LAUNCH TEST'}
              </motion.button>
            </div>
          </div>
        </motion.div>

      </div>
    </>
  );
};

export default Index;
