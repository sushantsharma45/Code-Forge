import { useState } from 'react';
import { Trash2, Plus, Zap, BookOpen, Settings } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export type TestCaseCategory = 'single' | 'array' | 'permutation' | 'tree' | 'graph' | 'string' | 'matrix' | 'specialized';

export interface TestCaseType {
  id: string;
  category: TestCaseCategory;
  name: string;
  description: string;
  config?: Record<string, any>;
}

interface TestQueueItem extends TestCaseType {
  queueId: string;
}

interface TestCaseTypeSelectorProps {
  queue: TestQueueItem[];
  onQueueChange: (queue: TestQueueItem[]) => void;
  onGenerateAll?: (testCases: string[]) => void;
}

const TEST_CASE_TYPES: Record<TestCaseCategory, TestCaseType[]> = {
  single: [
    { id: 'single-min', category: 'single', name: 'Minimum value', description: 'Minimum allowed value' },
    { id: 'single-max', category: 'single', name: 'Maximum value', description: 'Maximum allowed value' },
    { id: 'single-random', category: 'single', name: 'Random value', description: 'A random in-range value' },
    { id: 'single-boundary', category: 'single', name: 'Boundary value', description: 'Value near constraints' },
  ],
  array: [
    { id: 'array-distinct', category: 'array', name: 'All distinct elements', description: 'Distinct values' },
    { id: 'array-permutation', category: 'array', name: 'Permutation of n', description: 'Permutation [1..n]' },
    { id: 'array-increasing', category: 'array', name: 'Increasing sequence', description: 'Non-decreasing sequence' },
    { id: 'array-decreasing', category: 'array', name: 'Decreasing sequence', description: 'Non-increasing sequence' },
    { id: 'array-strict-incr', category: 'array', name: 'Strictly increasing', description: 'Strictly increasing' },
    { id: 'array-strict-decr', category: 'array', name: 'Strictly decreasing', description: 'Strictly decreasing' },
    { id: 'array-alt', category: 'array', name: 'Alternating high/low', description: 'High/low pattern' },
    { id: 'array-equal', category: 'array', name: 'All equal elements', description: 'All same value' },
    { id: 'array-random', category: 'array', name: 'Random array', description: 'Uniform random values' },
    { id: 'array-zeros-neg-max', category: 'array', name: 'Zeros / Negatives / Max', description: 'Zeros, negatives and max-values mix' },
  ],
  permutation: [
    { id: 'perm-identity', category: 'permutation', name: 'Identity', description: '[1,2,3..]' },
    { id: 'perm-reverse', category: 'permutation', name: 'Reverse', description: '[n..1]' },
    { id: 'perm-random', category: 'permutation', name: 'Random', description: 'Random permutation' },
    { id: 'perm-special', category: 'permutation', name: 'Special pattern', description: 'Alternate high/low or rotations' },
  ],
  tree: [
    { id: 'tree-chain', category: 'tree', name: 'Chain / Linear tree', description: '1-2-3-...-n' },
    { id: 'tree-star', category: 'tree', name: 'Star tree', description: 'One central node' },
    { id: 'tree-complete', category: 'tree', name: 'Complete binary tree', description: 'Balanced binary structure' },
    { id: 'tree-equal-weights', category: 'tree', name: 'Equal edge weights', description: 'All edges same weight' },
    { id: 'tree-random', category: 'tree', name: 'Random tree', description: 'Random parent connections' },
  ],
  graph: [
    { id: 'graph-cyclic', category: 'graph', name: 'Cyclic graph', description: 'Contains cycles' },
    { id: 'graph-acyclic', category: 'graph', name: 'Acyclic (DAG)', description: 'Directed acyclic graph' },
    { id: 'graph-hamiltonian', category: 'graph', name: 'Hamiltonian', description: 'Hamiltonian cycle present' },
    { id: 'graph-eulerian', category: 'graph', name: 'Eulerian', description: 'Eulerian trail/circuit' },
    { id: 'graph-connected', category: 'graph', name: 'Connected / Disconnected', description: 'Vary connectivity' },
    { id: 'graph-complete', category: 'graph', name: 'Complete (dense)', description: 'Fully connected' },
    { id: 'graph-sparse', category: 'graph', name: 'Sparse', description: 'Few edges' },
    { id: 'graph-selfloops', category: 'graph', name: 'Self-loops / multi-edges', description: 'If allowed by problem' },
    { id: 'graph-weights', category: 'graph', name: 'Equal / Random weights', description: 'Edge weight patterns' },
  ],
  string: [
    { id: 'str-binary', category: 'string', name: 'Binary string', description: '0/1 strings' },
    { id: 'str-all-same', category: 'string', name: 'All same char', description: 'aaaaa' },
    { id: 'str-alternating', category: 'string', name: 'Alternating chars', description: 'ababab' },
    { id: 'str-random', category: 'string', name: 'Random string', description: 'Random characters' },
    { id: 'str-palindrome', category: 'string', name: 'Palindrome', description: 'abccba' },
    { id: 'str-prefix', category: 'string', name: 'Prefix-repeating', description: 'abcabcabc' },
    { id: 'str-anagram', category: 'string', name: 'Anagrams', description: 'Same chars shuffled' },
    { id: 'str-empty-single', category: 'string', name: 'Empty / Single-char', description: '"" or "a"' },
  ],
  matrix: [
    { id: 'mat-distinct', category: 'matrix', name: 'All distinct elements', description: 'Unique values' },
    { id: 'mat-equal', category: 'matrix', name: 'All equal elements', description: 'Uniform matrix' },
    { id: 'mat-increasing', category: 'matrix', name: 'Increasing rows/cols', description: 'Sorted rows/cols' },
    { id: 'mat-checker', category: 'matrix', name: 'Checkerboard pattern', description: 'Alternating cells' },
    { id: 'mat-boundary', category: 'matrix', name: 'Boundary filled', description: 'Edges filled, center empty' },
    { id: 'mat-diagonal', category: 'matrix', name: 'Diagonal pattern', description: 'Diagonal filled' },
    { id: 'mat-random', category: 'matrix', name: 'Random matrix', description: 'Random values' },
  ],
  specialized: [
    { id: 'spec-intervals', category: 'specialized', name: 'Intervals', description: 'Overlapping / disjoint' },
    { id: 'spec-geometry', category: 'specialized', name: 'Geometry', description: 'Points / convex hull' },
    { id: 'spec-modular', category: 'specialized', name: 'Modular arithmetic', description: 'Near boundaries' },
    { id: 'spec-dynamic', category: 'specialized', name: 'Dynamic queries', description: 'Add / delete ops' },
  ],
};

const CATEGORY_LABELS: Record<TestCaseCategory, string> = {
  single: 'Single Variable',
  array: 'Array / Sequence',
  permutation: 'Permutation',
  tree: 'Tree',
  graph: 'Graph',
  string: 'String',
  matrix: 'Matrix / Grid',
  specialized: 'Specialized',
};

const TestCaseTypeSelector = ({ queue, onQueueChange, onGenerateAll }: TestCaseTypeSelectorProps) => {
  const [selectedCategory, setSelectedCategory] = useState<TestCaseCategory>('array');
  const [selectedType, setSelectedType] = useState<string>('array-equal');
  const [showConstraints, setShowConstraints] = useState(false);
  
  // Constraint state
  const [constraints, setConstraints] = useState({
    minValue: '1',
    maxValue: '1000000',
    arraySize: '10',
    minSize: '1',
    maxSize: '10000',
    dependency: 'independent',
  });

  const addToQueue = () => {
    const type = TEST_CASE_TYPES[selectedCategory].find(t => t.id === selectedType);
    if (type) {
      const newItem: TestQueueItem = {
        ...type,
        queueId: `${type.id}-${Date.now()}`,
        config: { ...constraints },
      };
      onQueueChange([...queue, newItem]);
      setShowConstraints(false);
    }
  };

  const removeFromQueue = (queueId: string) => {
    onQueueChange(queue.filter(item => item.queueId !== queueId));
  };

  return (
    <div className="panel-section h-full flex flex-col relative group overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="panel-header relative z-10">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
          <BookOpen className="w-4 h-4 text-accent animate-pulse-glow" />
          Input Generator Panel
        </h3>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-3 overflow-auto relative z-10">
        {/* Type Selector */}
        <div className="space-y-2">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block font-space uppercase tracking-wider">Category</label>
            <Select value={selectedCategory} onValueChange={(val) => {
              setSelectedCategory(val as TestCaseCategory);
              const firstType = TEST_CASE_TYPES[val as TestCaseCategory][0];
              setSelectedType(firstType.id);
              setShowConstraints(true);
            }}>
              <SelectTrigger className="input-field text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([cat, label]) => (
                  <SelectItem key={cat} value={cat}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Type selector removed — selecting a category now opens constraints directly */}

          <Dialog open={showConstraints} onOpenChange={setShowConstraints}>
            <DialogTrigger asChild>
              <button
                className="control-button control-button-secondary w-full flex items-center justify-center gap-2 font-space uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" />
                Add to Queue
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-tech uppercase tracking-widest">Constraint Configuration</DialogTitle>
                <DialogDescription className="text-xs">Set test input parameters and constraints</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase">Min Value</label>
                    <input
                      type="number"
                      value={constraints.minValue}
                      onChange={(e) => setConstraints({ ...constraints, minValue: e.target.value })}
                      className="input-field w-full text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase">Max Value</label>
                    <input
                      type="number"
                      value={constraints.maxValue}
                      onChange={(e) => setConstraints({ ...constraints, maxValue: e.target.value })}
                      className="input-field w-full text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase">Min Size</label>
                    <input
                      type="number"
                      value={constraints.minSize}
                      onChange={(e) => setConstraints({ ...constraints, minSize: e.target.value })}
                      className="input-field w-full text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block font-space uppercase">Max Size</label>
                    <input
                      type="number"
                      value={constraints.maxSize}
                      onChange={(e) => setConstraints({ ...constraints, maxSize: e.target.value })}
                      className="input-field w-full text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block font-space uppercase">Array Size (Fixed)</label>
                  <input
                    type="number"
                    value={constraints.arraySize}
                    onChange={(e) => setConstraints({ ...constraints, arraySize: e.target.value })}
                    className="input-field w-full text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted-foreground mb-1 block font-space uppercase">Dependency</label>
                  <Select value={constraints.dependency} onValueChange={(val) => setConstraints({ ...constraints, dependency: val })}>
                    <SelectTrigger className="input-field text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="independent">Independent</SelectItem>
                      <SelectItem value="dependent">Dependent</SelectItem>
                      <SelectItem value="incremental">Incremental</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={() => setShowConstraints(false)}
                    className="flex-1 control-button control-button-secondary font-space uppercase tracking-wider text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addToQueue}
                    className="flex-1 control-button control-button-primary font-space uppercase tracking-wider text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Generate All Button */}
        {queue.length > 0 && (
          <button
            onClick={() => {
              // Generate test cases based on queue
              const testCases: string[] = [];
              queue.forEach((item) => {
                // Simple generation logic - in real implementation this would be more sophisticated
                const config = item.config || {};
                const minVal = parseInt(config.minValue) || 1;
                const maxVal = parseInt(config.maxValue) || 100;
                const size = parseInt(config.arraySize) || 10;

                if (item.category === 'array') {
                  const arr = Array.from({ length: size }, () =>
                    Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal
                  );
                  testCases.push(`${size}\n${arr.join(' ')}`);
                } else if (item.category === 'single') {
                  testCases.push(`${Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal}`);
                } else {
                  // Default fallback
                  testCases.push(`${Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal}`);
                }
              });
              onGenerateAll?.(testCases);
            }}
            className="control-button control-button-primary w-full flex items-center justify-center gap-2 font-space uppercase tracking-wider"
          >
            <Zap className="w-3.5 h-3.5" />
            Generate All Test Cases
          </button>
        )}

        {/* Queue Display */}
        <div className="flex-1 border-t border-primary/20 pt-3">
          <h4 className="text-xs font-space text-muted-foreground uppercase tracking-wider mb-2">Queue ({queue.length})</h4>
          <div className="space-y-1.5 overflow-y-auto max-h-[200px]">
            {queue.length === 0 ? (
              <p className="text-xs text-muted-foreground italic text-center py-4">No test cases queued</p>
            ) : (
              queue.map((item, idx) => (
                <div
                  key={item.queueId}
                  className="flex items-center justify-between gap-2 p-2 rounded bg-primary/10 border border-primary/20 hover:bg-primary/15 transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-space text-foreground truncate">{idx + 1}. {item.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                  </div>
                  <button
                    onClick={() => removeFromQueue(item.queueId)}
                    className="p-1.5 hover:bg-destructive/20 rounded transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestCaseTypeSelector;
