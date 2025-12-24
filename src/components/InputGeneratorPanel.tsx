import { useState, useCallback } from 'react';
import { Puzzle, Plus, Trash2, Edit, Zap, RotateCcw, Copy, Download, Eye, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';

export type InputType = 'single' | 'array' | 'matrix' | 'graph' | 'tree' | 'custom';

export interface InputBlock {
  id: string;
  type: InputType;
  name: string;
  params: Record<string, any>;
}

interface QueueItem extends InputBlock {
  queueId: string;
}

interface InputGeneratorPanelProps {
  onGenerateAll?: (testCases: string[]) => void;
}

const TEST_CASE_PRESETS = [1, 10, 100, 1000, 10000];

const INPUT_TYPES = [
  { id: 'single' as InputType, name: 'Single', icon: '🔢' },
  { id: 'array' as InputType, name: 'Array', icon: '📊' },
  { id: 'matrix' as InputType, name: 'Matrix', icon: '🔳' },
  { id: 'graph' as InputType, name: 'Graph', icon: '🕸️' },
  { id: 'tree' as InputType, name: 'Tree', icon: '🌳' },
  { id: 'custom' as InputType, name: 'Custom', icon: '⚙️' },
];

const InputGeneratorPanel = ({ onGenerateAll }: InputGeneratorPanelProps) => {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [selectedType, setSelectedType] = useState<InputType>('single');
  const [selectedTestCount, setSelectedTestCount] = useState(100);
  const [seed, setSeed] = useState('');
  const [currentParams, setCurrentParams] = useState<Record<string, any>>({
    single: { minValue: 1, maxValue: 100, dataType: 'Integer', precision: 2, count: 1, allowNegative: false, delimiter: 'Space' },
    array: { arraySize: 10, minValue: 1, maxValue: 100, distinct: false, distinctMode: 'Random Unique', sortedOrder: 'Random', delimiter: 'Space', usePreviousVariable: false, multipleArrays: false, distributionType: 'Uniform' },
    matrix: { rows: 3, columns: 3, minValue: 0, maxValue: 1, dataType: 'Binary', precision: 2, symmetric: false, distinctPerRow: false, distinctGlobal: false, delimiter: 'Space' },
    graph: { nodes: 5, edges: 8, directed: false, weighted: false, weightMin: 1, weightMax: 10, connected: true, allowSelfLoops: false, allowMultiEdges: false, outputFormat: 'Edge List', labelRange: '1..N', usePreviousVariable: false },
    tree: { nodes: 5, weighted: false, weightMin: 1, weightMax: 10, rooted: true, structureType: 'Random', outputFormat: 'Edge List', nodeLabelRange: '1..N', usePreviousVariable: false },
    custom: { template: '{n}\n{array:n:1:100}', variableLinking: false },
  });
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [previewOutput, setPreviewOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const initializeParams = useCallback((type: InputType) => {
    const defaults = {
      single: { minValue: 1, maxValue: 100, dataType: 'Integer', precision: 2, count: 1, allowNegative: false, delimiter: 'Space' },
      array: { arraySize: 10, minValue: 1, maxValue: 100, distinct: false, distinctMode: 'Random Unique', sortedOrder: 'Random', delimiter: 'Space', usePreviousVariable: false, multipleArrays: false, distributionType: 'Uniform' },
      matrix: { rows: 3, columns: 3, minValue: 0, maxValue: 1, dataType: 'Binary', precision: 2, symmetric: false, distinctPerRow: false, distinctGlobal: false, delimiter: 'Space' },
      graph: { nodes: 5, edges: 8, directed: false, weighted: false, weightMin: 1, weightMax: 10, connected: true, allowSelfLoops: false, allowMultiEdges: false, outputFormat: 'Edge List', labelRange: '1..N', usePreviousVariable: false },
      tree: { nodes: 5, weighted: false, weightMin: 1, weightMax: 10, rooted: true, structureType: 'Random', outputFormat: 'Edge List', nodeLabelRange: '1..N', usePreviousVariable: false },
      custom: { template: '{n}\n{array:n:1:100}', variableLinking: false },
    };
    setCurrentParams(prev => ({ ...prev, [type]: defaults[type] }));
  }, []);

  const handleTypeChange = (type: InputType) => {
    setSelectedType(type);
    initializeParams(type);
  };

  const addToQueue = () => {
    const typeInfo = INPUT_TYPES.find(t => t.id === selectedType);
    if (typeInfo) {
      const block: QueueItem = {
        queueId: `${selectedType}-${Date.now()}`,
        id: selectedType,
        type: selectedType,
        name: typeInfo.name,
        params: { ...currentParams[selectedType] },
      };
      setQueue([...queue, block]);
    }
  };

  const removeFromQueue = (queueId: string) => {
    setQueue(queue.filter(item => item.queueId !== queueId));
  };

  const clearQueue = () => {
    setQueue([]);
  };

  const generateBlock = (block: QueueItem): string => {
    const { params } = block;

    switch (block.type) {
      case 'single':
        return String(Math.floor(Math.random() * (params.maxValue - params.minValue + 1)) + params.minValue);

      case 'array': {
        let arr = [];
        for (let i = 0; i < params.arraySize; i++) {
          arr.push(Math.floor(Math.random() * (params.maxValue - params.minValue + 1)) + params.minValue);
        }
        if (params.distinct) {
          arr = [...new Set(arr)];
          while (arr.length < params.arraySize) {
            arr.push(Math.floor(Math.random() * (params.maxValue - params.minValue + 1)) + params.minValue);
          }
          arr = [...new Set(arr)].slice(0, params.arraySize);
        }
        if (params.sorted) {
          arr.sort((a, b) => a - b);
        }
        return arr.join(' ');
      }

      case 'matrix': {
        const matrix = [];
        for (let i = 0; i < params.rows; i++) {
          const row = [];
          for (let j = 0; j < params.columns; j++) {
            if (params.binary) {
              row.push(Math.random() < 0.5 ? 0 : 1);
            } else {
              row.push(Math.floor(Math.random() * (params.maxValue - params.minValue + 1)) + params.minValue);
            }
          }
          matrix.push(row.join(' '));
        }
        return matrix.join('\n');
      }

      case 'graph': {
        const edges = [];
        const maxEdges = params.directed ? params.nodes * (params.nodes - 1) : params.nodes * (params.nodes - 1) / 2;
        const actualEdges = Math.min(params.edges, maxEdges);

        while (edges.length < actualEdges) {
          const u = Math.floor(Math.random() * params.nodes) + 1;
          const v = Math.floor(Math.random() * params.nodes) + 1;
          if (u !== v) {
            const edge = params.directed ? `${u} ${v}` : u < v ? `${u} ${v}` : `${v} ${u}`;
            if (!edges.includes(edge)) {
              let edgeStr = edge;
              if (params.weighted) {
                const weight = Math.floor(Math.random() * (params.weightMax - params.weightMin + 1)) + params.weightMin;
                edgeStr += ` ${weight}`;
              }
              edges.push(edgeStr);
            }
          }
        }
        return edges.join('\n');
      }

      case 'tree': {
        const edges = [];
        for (let i = 2; i <= params.nodes; i++) {
          const parent = Math.floor(Math.random() * (i - 1)) + 1;
          let edgeStr = `${parent} ${i}`;
          if (params.weighted) {
            const weight = Math.floor(Math.random() * 10) + 1;
            edgeStr += ` ${weight}`;
          }
          edges.push(edgeStr);
        }
        return edges.join('\n');
      }

      case 'custom':
        return params.template.replace(/\{(\w+)\}/g, (match: string, varName: string) => {
          if (varName === 'n') return '5';
          if (varName === 'm') return '3';
          return match;
        });

      default:
        return '';
    }
  };

  const generateAll = async () => {
    setIsGenerating(true);

    try {
      const outputs = [];
      for (let testCase = 0; testCase < selectedTestCount; testCase++) {
        const testCaseOutput = queue.map(block => generateBlock(block)).join('\n');
        outputs.push(`Test Case ${testCase + 1}:\n${testCaseOutput}`);
      }

      const finalOutput = outputs.join('\n\n');
      setGeneratedOutput(finalOutput);

      onGenerateAll?.(outputs);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedOutput);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadTxt = () => {
    const blob = new Blob([generatedOutput], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated_input_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const regenerate = () => {
    generateAll();
  };

  const previewSample = () => {
    const block: QueueItem = {
      queueId: 'preview',
      id: selectedType,
      type: selectedType,
      name: '',
      params: currentParams[selectedType],
    };
    const output = generateBlock(block);
    setPreviewOutput(output);
  };

  const resetFields = () => {
    initializeParams(selectedType);
    setPreviewOutput('');
  };

  const renderParameterInputs = () => {
    const params = currentParams[selectedType] || {};

    switch (selectedType) {
      case 'single':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
              <Label className="text-xs label-text mb-1 block">Min Value</Label>
                <Input
                  type="number"
                  value={params.minValue || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, minValue: parseInt(e.target.value) || 1 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
              <div>
                <Label className="text-xs label-text mb-1 block">Max Value</Label>
                <Input
                  type="number"
                  value={params.maxValue || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, maxValue: parseInt(e.target.value) || 100 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Data Type</Label>
              <Select
                value={params.dataType || 'Integer'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, dataType: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Integer">Integer</SelectItem>
                  <SelectItem value="Float">Float</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {params.dataType === 'Float' && (
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Precision</Label>
                <Input
                  type="number"
                  value={params.precision || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, precision: parseInt(e.target.value) || 2 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            )}
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Count</Label>
              <Input
                type="number"
                value={params.count || ''}
                onChange={(e) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, count: parseInt(e.target.value) || 1 }
                })}
                className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="allowNegative"
                  checked={params.allowNegative || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, allowNegative: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="allowNegative" className="text-xs font-mono uppercase text-muted-foreground">Allow Negative</Label>
              </div>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Delimiter</Label>
              <Select
                value={params.delimiter || 'Space'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, delimiter: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Space">Space</SelectItem>
                  <SelectItem value="Newline">Newline</SelectItem>
                  <SelectItem value="Comma">Comma</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>
        );

      case 'array':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Array Size (n)</Label>
              <Input
                type="number"
                value={params.arraySize || ''}
                onChange={(e) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, arraySize: parseInt(e.target.value) || 10 }
                })}
                className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Min Value</Label>
                <Input
                  type="number"
                  value={params.minValue || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, minValue: parseInt(e.target.value) || 1 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Max Value</Label>
                <Input
                  type="number"
                  value={params.maxValue || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, maxValue: parseInt(e.target.value) || 100 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="distinct"
                  checked={params.distinct || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, distinct: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="distinct" className="text-xs font-mono uppercase text-muted-foreground">Distinct Values</Label>
              </div>
            </div>
            {params.distinct && (
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Distinct Mode</Label>
                <Select
                  value={params.distinctMode || 'Random Unique'}
                  onValueChange={(value) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, distinctMode: value }
                  })}
                >
                  <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Random Unique">Random Unique</SelectItem>
                    <SelectItem value="Permutation">Permutation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Sorted Order</Label>
              <Select
                value={params.sortedOrder || 'Random'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, sortedOrder: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Random">Random</SelectItem>
                  <SelectItem value="Ascending">Ascending</SelectItem>
                  <SelectItem value="Descending">Descending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Delimiter</Label>
              <Select
                value={params.delimiter || 'Space'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, delimiter: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Space">Space</SelectItem>
                  <SelectItem value="Newline">Newline</SelectItem>
                  <SelectItem value="Comma">Comma</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </motion.div>
        );

      case 'matrix':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Rows</Label>
                <Input
                  type="number"
                  value={params.rows || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, rows: parseInt(e.target.value) || 3 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Columns</Label>
                <Input
                  type="number"
                  value={params.columns || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, columns: parseInt(e.target.value) || 3 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Min Value</Label>
                <Input
                  type="number"
                  value={params.minValue || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, minValue: parseInt(e.target.value) || 0 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Max Value</Label>
                <Input
                  type="number"
                  value={params.maxValue || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, maxValue: parseInt(e.target.value) || 1 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Data Type</Label>
              <Select
                value={params.dataType || 'Binary'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, dataType: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Integer">Integer</SelectItem>
                  <SelectItem value="Float">Float</SelectItem>
                  <SelectItem value="Binary">Binary</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {params.dataType === 'Float' && (
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Precision</Label>
                <Input
                  type="number"
                  value={params.precision || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, precision: parseInt(e.target.value) || 2 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            )}
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="symmetric"
                  checked={params.symmetric || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, symmetric: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="symmetric" className="text-xs font-mono uppercase text-muted-foreground">Symmetric Matrix</Label>
              </div>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Delimiter</Label>
              <Select
                value={params.delimiter || 'Space'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, delimiter: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Space">Space</SelectItem>
                  <SelectItem value="Comma">Comma</SelectItem>
                  <SelectItem value="Newline">Newline</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </motion.div>
        );

      case 'graph':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Nodes (N)</Label>
                <Input
                  type="number"
                  value={params.nodes || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, nodes: parseInt(e.target.value) || 5 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
              <div>
                <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Edges (M)</Label>
                <Input
                  type="number"
                  value={params.edges || ''}
                  onChange={(e) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, edges: parseInt(e.target.value) || 8 }
                  })}
                  className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="directed"
                  checked={params.directed || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, directed: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="directed" className="text-xs font-mono uppercase text-muted-foreground">Directed</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="weighted"
                  checked={params.weighted || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, weighted: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="weighted" className="text-xs font-mono uppercase text-muted-foreground">Weighted</Label>
              </div>
            </div>
            {params.weighted && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Weight Min</Label>
                  <Input
                    type="number"
                    value={params.weightMin || ''}
                    onChange={(e) => setCurrentParams({
                      ...currentParams,
                      [selectedType]: { ...params, weightMin: parseInt(e.target.value) || 1 }
                    })}
                    className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Weight Max</Label>
                  <Input
                    type="number"
                    value={params.weightMax || ''}
                    onChange={(e) => setCurrentParams({
                      ...currentParams,
                      [selectedType]: { ...params, weightMax: parseInt(e.target.value) || 10 }
                    })}
                    className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                  />
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="connected"
                  checked={params.connected || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, connected: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="connected" className="text-xs font-mono uppercase text-muted-foreground">Connected Graph</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="allowSelfLoops"
                  checked={params.allowSelfLoops || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, allowSelfLoops: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="allowSelfLoops" className="text-xs font-mono uppercase text-muted-foreground">Allow Self-Loops</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="allowMultiEdges"
                  checked={params.allowMultiEdges || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, allowMultiEdges: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="allowMultiEdges" className="text-xs font-mono uppercase text-muted-foreground">Allow Multi-Edges</Label>
              </div>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Output Format</Label>
              <Select
                value={params.outputFormat || 'Edge List'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, outputFormat: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Edge List">Edge List</SelectItem>
                  <SelectItem value="Adjacency List">Adjacency List</SelectItem>
                  <SelectItem value="Adjacency Matrix">Adjacency Matrix</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </motion.div>
        );

      case 'tree':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Nodes (N)</Label>
              <Input
                type="number"
                value={params.nodes || ''}
                onChange={(e) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, nodes: parseInt(e.target.value) || 5 }
                })}
                className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="weighted"
                  checked={params.weighted || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, weighted: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="weighted" className="text-xs font-mono uppercase text-muted-foreground">Weighted</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rooted"
                  checked={params.rooted || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, rooted: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="rooted" className="text-xs font-mono uppercase text-muted-foreground">Rooted Tree</Label>
              </div>
            </div>
            {params.weighted && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Weight Min</Label>
                  <Input
                    type="number"
                    value={params.weightMin || ''}
                    onChange={(e) => setCurrentParams({
                      ...currentParams,
                      [selectedType]: { ...params, weightMin: parseInt(e.target.value) || 1 }
                    })}
                    className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Weight Max</Label>
                  <Input
                    type="number"
                    value={params.weightMax || ''}
                    onChange={(e) => setCurrentParams({
                      ...currentParams,
                      [selectedType]: { ...params, weightMax: parseInt(e.target.value) || 10 }
                    })}
                    className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
                  />
                </div>
              </div>
            )}
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Structure Type</Label>
              <Select
                value={params.structureType || 'Random'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, structureType: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Random">Random</SelectItem>
                  <SelectItem value="Star">Star</SelectItem>
                  <SelectItem value="Chain">Chain</SelectItem>
                  <SelectItem value="Balanced">Balanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Output Format</Label>
              <Select
                value={params.outputFormat || 'Edge List'}
                onValueChange={(value) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, outputFormat: value }
                })}
              >
                <SelectTrigger className="bg-background border-border text-foreground focus:border-primary focus:ring-primary/20 text-xs h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Edge List">Edge List</SelectItem>
                  <SelectItem value="Parent Array">Parent Array</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </motion.div>
        );

      case 'custom':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div>
              <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Template Editor</Label>
              <Textarea
                value={params.template || ''}
                onChange={(e) => setCurrentParams({
                  ...currentParams,
                  [selectedType]: { ...params, template: e.target.value }
                })}
                placeholder="{n}\n{array:n:1:100}"
                className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs min-h-[80px] font-mono"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="variableLinking"
                  checked={params.variableLinking || false}
                  onCheckedChange={(checked) => setCurrentParams({
                    ...currentParams,
                    [selectedType]: { ...params, variableLinking: checked }
                  })}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="variableLinking" className="text-xs font-mono uppercase text-muted-foreground">Variable Linking</Label>
              </div>
            </div>
            <div className="border-t pt-3">
              <h5 className="text-xs font-mono uppercase text-muted-foreground mb-2">Supported Placeholders</h5>
              <div className="text-xs text-muted-foreground space-y-1">
                <div><code className="bg-secondary px-1 rounded">{`{n}`}</code> - Inserts single variable</div>
                <div><code className="bg-secondary px-1 rounded">{`{array:size:min:max}`}</code> - Inserts generated array</div>
                <div><code className="bg-secondary px-1 rounded">{`{matrix:r:c:min:max}`}</code> - Inserts generated matrix</div>
                <div><code className="bg-secondary px-1 rounded">{`{graph:n:m:weighted}`}</code> - Inserts graph structure</div>
                <div><code className="bg-secondary px-1 rounded">{`{tree:n}`}</code> - Inserts generated tree</div>
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="h-full flex flex-col bg-card rounded-xl p-6 shadow-lg border border-border relative overflow-hidden"
    >
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-accent/3 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />

      {/* Header */}
      <div className="relative z-10 mb-6">
        <h3 className="text-sm panel-title flex items-center gap-2">
          <Puzzle className="w-4 h-4 text-primary animate-pulse" />
          🧩 Input Generator
        </h3>
      </div>

      <div className="flex-1 flex flex-col gap-6 overflow-auto relative z-10">
        {/* Global Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="bg-card/80 backdrop-blur-sm rounded-lg p-4 border border-border shadow-sm"
        >
          <h4 className="text-xs font-mono uppercase text-foreground mb-3 tracking-wider">Global Controls</h4>

          {/* Test Case Presets */}
          <div className="mb-4">
            <Label className="text-xs font-mono uppercase text-muted-foreground mb-2 block">Test Cases</Label>
            <div className="flex gap-2 flex-wrap">
              {TEST_CASE_PRESETS.map((count) => (
                <motion.button
                  key={count}
                  onClick={() => setSelectedTestCount(count)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase transition-all duration-200 border ${
                    selectedTestCount === count
                      ? 'bg-primary/15 text-primary border-primary shadow-sm'
                      : 'bg-secondary/50 text-muted-foreground border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {count.toLocaleString()}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Seed Input */}
          <div className="mb-4">
            <Label className="text-xs font-mono uppercase text-muted-foreground mb-1 block">Seed (Optional)</Label>
            <Input
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="Leave empty for random"
              className="bg-background border-border text-foreground placeholder-muted-foreground focus:border-primary focus:ring-primary/20 text-xs h-8"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <motion.button
              onClick={generateAll}
              disabled={queue.length === 0 || isGenerating}
              className={`flex-1 py-2.5 px-4 rounded-lg font-mono text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                queue.length === 0 || isGenerating
                  ? 'bg-muted text-muted-foreground cursor-not-allowed'
                  : 'bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-sm hover:shadow-md'
              }`}
              whileHover={queue.length > 0 && !isGenerating ? { scale: 1.02 } : {}}
              whileTap={queue.length > 0 && !isGenerating ? { scale: 0.98 } : {}}
            >
              <Zap className="w-3.5 h-3.5" />
              Generate All
            </motion.button>

            <motion.button
              onClick={clearQueue}
              className="px-4 py-2.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all duration-200 bg-secondary/50 text-secondary-foreground border border-border hover:border-border hover:bg-secondary/80"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Clear Queue
            </motion.button>
          </div>
        </motion.div>

        {/* Input Type Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="bg-card/80 backdrop-blur-sm rounded-lg p-4 border border-border shadow-sm"
        >
          <h4 className="text-xs font-mono uppercase text-foreground mb-3 tracking-wider">Input Type</h4>

          {/* Type Selector - Pill Buttons Grid */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {INPUT_TYPES.map((type) => (
              <motion.button
                key={type.id}
                onClick={() => handleTypeChange(type.id)}
                className={`p-2 rounded-lg text-xs font-mono uppercase transition-all duration-200 border ${
                  selectedType === type.id
                    ? 'bg-primary/15 text-primary border-primary shadow-sm'
                    : 'bg-secondary/50 text-muted-foreground border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-center">
                  <div className="text-sm mb-1">{type.icon}</div>
                  <div>{type.name}</div>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Parameter Inputs */}
          {renderParameterInputs()}

          {/* Preview Section */}
          <AnimatePresence>
            {previewOutput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-4 p-3 bg-editor-bg border border-border rounded-lg"
              >
                <h5 className="text-xs font-mono uppercase text-muted-foreground mb-2">Preview Sample</h5>
                <Textarea
                  value={previewOutput}
                  readOnly
                  className="bg-transparent border-none text-foreground font-mono text-xs min-h-[40px] resize-none p-0"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Shared Controls */}
          <div className="flex gap-2 mt-4">
            <motion.button
              onClick={previewSample}
              className="flex-1 py-2 px-3 rounded-lg button-text transition-all duration-200 bg-secondary/50 text-secondary-foreground border border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5 flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </motion.button>

            <motion.button
              onClick={resetFields}
              className="flex-1 py-2 px-3 rounded-lg button-text transition-all duration-200 bg-secondary/50 text-secondary-foreground border border-border hover:border-destructive/50 hover:text-destructive hover:bg-destructive/5 flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </motion.button>

            <motion.button
              onClick={addToQueue}
              className="flex-1 py-2 px-3 rounded-lg button-text transition-all duration-200 bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-3.5 h-3.5" />
              Add to Queue
            </motion.button>
          </div>
        </motion.div>

        {/* Queue Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="bg-card/80 backdrop-blur-sm rounded-lg p-4 border border-border shadow-sm flex-1"
        >
          <h4 className="text-xs font-mono uppercase text-foreground mb-3 tracking-wider">Queue ({queue.length})</h4>

          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            <AnimatePresence>
              {queue.length === 0 ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-muted-foreground italic text-center py-4 font-mono"
                >
                  No blocks in queue
                </motion.p>
              ) : (
                queue.map((item, index) => (
                  <motion.div
                    key={item.queueId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-secondary/30 border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all duration-200"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono text-foreground">
                        #{index + 1} {item.name} → {
                          item.type === 'single' ? `${item.params.minValue}-${item.params.maxValue}` :
                          item.type === 'array' ? `size=${item.params.arraySize}` :
                          item.type === 'matrix' ? `${item.params.rows}×${item.params.columns}` :
                          item.type === 'graph' ? `n=${item.params.nodes}, e=${item.params.edges}` :
                          item.type === 'tree' ? `n=${item.params.nodes}` :
                          'Template'
                        }
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <motion.button
                        onClick={() => {/* Edit functionality */}}
                        className="p-1.5 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-150"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </motion.button>
                      <motion.button
                        onClick={() => removeFromQueue(item.queueId)}
                        className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-150"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Output Section */}
        <AnimatePresence>
          {generatedOutput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-card/80 backdrop-blur-sm rounded-lg p-4 border border-border shadow-sm"
            >
              <h4 className="text-xs font-mono uppercase text-foreground mb-3 tracking-wider">Generated Output</h4>

              <Textarea
                value={generatedOutput}
                readOnly
                className="bg-editor-bg border-border text-foreground font-mono text-xs min-h-[100px] resize-none"
              />

              <div className="flex gap-2 mt-3">
                <motion.button
                  onClick={copyToClipboard}
                  className="px-3 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all duration-200 bg-secondary/50 text-secondary-foreground border border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </motion.button>

                <motion.button
                  onClick={downloadTxt}
                  className="px-3 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all duration-200 bg-secondary/50 text-secondary-foreground border border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </motion.button>

                <motion.button
                  onClick={regenerate}
                  className="px-3 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all duration-200 bg-secondary/50 text-secondary-foreground border border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Regenerate
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default InputGeneratorPanel;
