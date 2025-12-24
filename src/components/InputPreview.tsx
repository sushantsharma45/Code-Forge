import { FileInput, Copy, Trash2, Save, Zap } from 'lucide-react';

interface InputPreviewProps {
  input: string;
  onChange: (value: string) => void;
}

const InputPreview = ({ input, onChange }: InputPreviewProps) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(input);
  };

  const handleClear = () => {
    onChange('');
  };

  const lines = input.trim().split('\n').length;
  const chars = input.length;

  return (
    <div className="panel-section h-full flex flex-col relative group overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="panel-header relative z-10">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2 font-tech uppercase tracking-widest">
          <FileInput className="w-4 h-4 text-primary" />
          Input Data
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded hover:bg-primary/20 transition-all duration-200 text-muted-foreground hover:text-primary group/copy"
            title="Copy input"
          >
            <Copy className="w-3.5 h-3.5 transition-transform group-hover/copy:scale-110" />
          </button>
          <button
            className="p-1.5 rounded hover:bg-accent/20 transition-all duration-200 text-muted-foreground hover:text-accent group/save"
            title="Save input"
          >
            <Save className="w-3.5 h-3.5 transition-transform group-hover/save:scale-110" />
          </button>
          <button
            onClick={handleClear}
            className="p-1.5 rounded hover:bg-destructive/20 transition-all duration-200 text-muted-foreground hover:text-destructive group/clear"
            title="Clear input"
          >
            <Trash2 className="w-3.5 h-3.5 transition-transform group-hover/clear:scale-110" />
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="px-4 py-2 bg-muted/30 border-b border-primary/20 flex items-center gap-4 text-xs font-mono text-muted-foreground relative z-10">
        <span className="text-accent"><span className="text-primary font-bold">{lines}</span> lines</span>
        <span className="text-accent"><span className="text-primary font-bold">{chars}</span> chars</span>
      </div>

      <div className="flex-1 p-3 overflow-auto relative z-10">
        <textarea
          value={input}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Input data appears here..."
          className="w-full h-full min-h-[120px] bg-transparent border-0 resize-none font-mono text-xs text-accent placeholder:text-muted-foreground focus:outline-none placeholder:font-space placeholder:uppercase placeholder:tracking-wider placeholder:text-sm"
        />
      </div>
    </div>
  );
};

export default InputPreview;
