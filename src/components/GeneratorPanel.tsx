import { useState } from 'react';
import React, { forwardRef } from 'react';
import { 
  Variable, 
  List, 
  Grid3X3, 
  GitBranch, 
  TreeDeciduous,
  Code,
  Shuffle,
  Lock,
  Save,
  Wand2
} from 'lucide-react';

type GeneratorType = 'single' | 'array' | 'matrix' | 'graph' | 'tree' | 'custom';

interface GeneratorConfig {
  minVal: number;
  maxVal: number;
  size?: number;
  rows?: number;
  cols?: number;
  nodes?: number;
  edges?: number;
  seed?: string;
}

interface GeneratorPanelProps {
  onGenerate: (input: string) => void;
  onConfigChange?: (config: GeneratorConfig) => void;
  onGenerateRef?: React.MutableRefObject<() => string>;
}

const generators: { type: GeneratorType; label: string; icon: React.ReactNode }[] = [
  { type: 'single', label: 'Single', icon: <Variable className="w-3.5 h-3.5" /> },
  { type: 'array', label: 'Array', icon: <List className="w-3.5 h-3.5" /> },
  { type: 'matrix', label: 'Matrix', icon: <Grid3X3 className="w-3.5 h-3.5" /> },
  { type: 'graph', label: 'Graph', icon: <GitBranch className="w-3.5 h-3.5" /> },
  { type: 'tree', label: 'Tree', icon: <TreeDeciduous className="w-3.5 h-3.5" /> },
  { type: 'custom', label: 'Custom', icon: <Code className="w-3.5 h-3.5" /> },
];

const GeneratorPanel = forwardRef(({ onGenerate, onGenerateRef }: GeneratorPanelProps, ref: React.Ref<any>) => {
  const [activeType, setActiveType] = useState<GeneratorType>('array');
  const [config, setConfig] = useState<GeneratorConfig>({
    minVal: 1,
    maxVal: 100,
    size: 10,
    rows: 5,
    cols: 5,
    nodes: 10,
    edges: 15,
    seed: '',
  });
  const [useSeed, setUseSeed] = useState(false);
  const [customCode, setCustomCode] = useState('');

  const generateRandomInput = (type: GeneratorType, cfg: GeneratorConfig): string => {
    let input = '';
    const random = (min: number, max: number) => 
      Math.floor(Math.random() * (max - min + 1)) + min;

    switch (type) {
      case 'single':
        input = `${random(cfg.minVal, cfg.maxVal)}`;
        break;
      case 'array':
        const arr = Array.from({ length: cfg.size }, () => 
          random(cfg.minVal, cfg.maxVal)
        );
        input = `${cfg.size}\n${arr.join(' ')}`;
        break;
      case 'matrix':
        const rows = cfg.rows || 5;
        const cols = cfg.cols || 5;
        const matrix = Array.from({ length: rows }, () =>
          Array.from({ length: cols }, () => random(cfg.minVal, cfg.maxVal)).join(' ')
        );
        input = `${rows} ${cols}\n${matrix.join('\n')}`;
        break;
      case 'graph':
        const n = cfg.nodes || 10;
        const m = cfg.edges || 15;
        const edges: string[] = [];
        for (let i = 0; i < m; i++) {
          const u = random(1, n);
          const v = random(1, n);
          edges.push(`${u} ${v}`);
        }
        input = `${n} ${m}\n${edges.join('\n')}`;
        break;
      case 'tree':
        const treeN = cfg.nodes || 10;
        const treeEdges: string[] = [];
        for (let i = 2; i <= treeN; i++) {
          const parent = random(1, i - 1);
          treeEdges.push(`${parent} ${i}`);
        }
        input = `${treeN}\n${treeEdges.join('\n')}`;
        break;
      case 'custom':
        input = customCode;
        break;
    }

    return input;
  };

  const generateInput = () => {
    const input = generateRandomInput(activeType, config);
    onGenerate(input);
  };

  // Expose the generator function to parent component
  React.useImperativeHandle(ref, () => ({
    generate: () => generateRandomInput(activeType, config),
  }), [activeType, config, customCode]);

  return (
    <div className="panel-section h-full flex flex-col relative group overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="panel-header relative z-10">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
          <Shuffle className="w-4 h-4 text-accent animate-pulse-glow" />
          Generator
        </h3>
        <button
          onClick={generateInput}
          className="control-button control-button-primary text-xs font-space uppercase tracking-wider flex items-center gap-1 group/gen"
        >
          <Wand2 className="w-3.5 h-3.5 transition-transform group-hover/gen:rotate-12" />
          Run
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3 overflow-auto relative z-10">
        {/* Generator Type Selection */}
        <div className="flex flex-wrap gap-2">
          {generators.map(({ type, label, icon }) => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              className={`generator-chip flex items-center gap-1.5 transition-all ${
                activeType === type ? 'generator-chip-active shadow-lg' : ''
              }`}
            >
              {icon}
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>

        {/* Configuration Fields */}
        <div className="space-y-2.5">
          {activeType !== 'custom' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Min</label>
                  <input
                    type="number"
                    value={config.minVal}
                    onChange={(e) => setConfig({ ...config, minVal: parseInt(e.target.value) || 0 })}
                    className="input-field w-full font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Max</label>
                  <input
                    type="number"
                    value={config.maxVal}
                    onChange={(e) => setConfig({ ...config, maxVal: parseInt(e.target.value) || 0 })}
                    className="input-field w-full font-mono text-xs"
                  />
                </div>
              </div>

              {(activeType === 'array') && (
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Size</label>
                  <input
                    type="number"
                    value={config.size}
                    onChange={(e) => setConfig({ ...config, size: parseInt(e.target.value) || 0 })}
                    className="input-field w-full font-mono text-xs"
                  />
                </div>
              )}

              {activeType === 'matrix' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Rows</label>
                    <input
                      type="number"
                      value={config.rows}
                      onChange={(e) => setConfig({ ...config, rows: parseInt(e.target.value) || 0 })}
                      className="input-field w-full font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Cols</label>
                    <input
                      type="number"
                      value={config.cols}
                      onChange={(e) => setConfig({ ...config, cols: parseInt(e.target.value) || 0 })}
                      className="input-field w-full font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {(activeType === 'graph' || activeType === 'tree') && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Nodes</label>
                    <input
                      type="number"
                      value={config.nodes}
                      onChange={(e) => setConfig({ ...config, nodes: parseInt(e.target.value) || 0 })}
                      className="input-field w-full font-mono text-xs"
                    />
                  </div>
                  {activeType === 'graph' && (
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Edges</label>
                      <input
                        type="number"
                        value={config.edges}
                        onChange={(e) => setConfig({ ...config, edges: parseInt(e.target.value) || 0 })}
                        className="input-field w-full font-mono text-xs"
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeType === 'custom' && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Code</label>
              <textarea
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="Custom data generator..."
                className="input-field w-full h-20 font-mono text-xs resize-none"
              />
            </div>
          )}

          {/* Seed Option */}
          <div className="flex items-center gap-2 pt-1 border-t border-primary/20">
            <button
              onClick={() => setUseSeed(!useSeed)}
              className={`flex items-center gap-1.5 text-xs transition-colors px-2 py-1.5 rounded ${
                useSeed ? 'text-primary bg-primary/20' : 'text-muted-foreground hover:text-primary hover:bg-primary/10'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="font-space uppercase tracking-wider">Seed</span>
            </button>
            {useSeed && (
              <input
                type="text"
                value={config.seed}
                onChange={(e) => setConfig({ ...config, seed: e.target.value })}
                placeholder="Seed..."
                className="input-field flex-1 font-mono text-xs"
              />
            )}
          </div>
        </div>

        {/* Save Button */}
        <button className="control-button control-button-secondary flex items-center justify-center gap-2 mt-auto font-space uppercase tracking-wider">
          <Save className="w-3.5 h-3.5" />
          Save
        </button>
      </div>
    </div>
  );
});

GeneratorPanel.displayName = 'GeneratorPanel';

export default GeneratorPanel;
