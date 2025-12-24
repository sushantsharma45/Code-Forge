import { useState } from 'react';
import { Cpu } from 'lucide-react';

interface TestControlsProps {
  onRun: (config: TestConfig) => void;
  onStop: () => void;
  isRunning: boolean;
  progress: number;
  totalTests: number;
  currentTest: number;
  initialTestCount?: number;
  onConfigChange?: (config: TestConfig) => void;
}

export interface TestConfig {
  testCount: number;
  stopOnFailure: boolean;
  autoMinimize: boolean;
}

const TestControls = ({
  onRun,
  onStop,
  isRunning,
  progress,
  totalTests,
  currentTest,
  initialTestCount,
  onConfigChange,
}: TestControlsProps) => {
  const [config, setConfig] = useState<TestConfig>({
    testCount: initialTestCount ?? 1000,
    stopOnFailure: true,
    autoMinimize: true,
  });

  const handleUpdateConfig = (next: TestConfig) => {
    setConfig(next);
    onConfigChange?.(next);
  };

  const handleRun = () => {
    onRun(config);
  };

  const presets = [100, 1000, 10000, 100000];

  return (
    <div className="panel-section flex flex-col h-full">
      <div className="panel-header">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
          <Cpu className="w-4 h-4 text-primary animate-pulse-glow" />
          Stress Test
        </h3>
      </div>

      <div className="p-4 space-y-4 flex-1 flex flex-col relative z-10">
        {/* Test Count */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block font-space uppercase tracking-wider">Test Cases</label>
          <div className="flex gap-2 flex-wrap">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => handleUpdateConfig({ ...config, testCount: preset })}
                className={`generator-chip transition-all ${
                  config.testCount === preset ? 'generator-chip-active shadow-lg' : ''
                }`}
              >
                {preset.toLocaleString()}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={config.testCount}
            onChange={(e) => handleUpdateConfig({ ...config, testCount: parseInt(e.target.value) || 100 })}
            className="input-field w-full font-mono text-xs mt-2"
            placeholder="Custom count..."
          />
        </div>

        {/* Options removed per user request - spacer kept for layout */}
        <div className="pt-2" />

      </div>
    </div>
  );
};

export default TestControls;
