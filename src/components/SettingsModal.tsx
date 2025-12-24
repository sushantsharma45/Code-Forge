import { X, Volume2, Sun, Wind } from 'lucide-react';
import { useState } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const [settings, setSettings] = useState({
    soundEnabled: true,
    theme: 'dark',
    animations: true,
    autoFormat: true,
  });

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-96 max-w-[90vw]">
        <div className="bg-card border border-primary/50 rounded-lg shadow-2xl overflow-hidden card-neon animate-slide-in">
          {/* Header */}
          <div className="px-6 py-4 border-b border-primary/30 bg-primary/10 flex items-center justify-between">
            <h2 className="text-lg font-tech font-bold text-primary uppercase tracking-wider">Settings</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-primary/20 transition-colors rounded text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-5">
            {/* Sound Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-primary" />
                <span className="font-space text-sm uppercase tracking-wider text-foreground">Sound Effects</span>
              </div>
              <button
                onClick={() => setSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
                className={`w-12 h-6 rounded-full transition-all ${
                  settings.soundEnabled ? 'bg-primary' : 'bg-muted'
                } relative`}
              >
                <div className={`w-5 h-5 bg-foreground rounded-full transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}></div>
              </button>
            </div>

            {/* Theme */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sun className="w-5 h-5 text-primary" />
                <span className="font-space text-sm uppercase tracking-wider text-foreground">Theme</span>
              </div>
              <select
                value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                className="bg-secondary border border-primary/30 rounded px-3 py-1.5 text-sm font-space text-foreground focus:outline-none focus:border-primary"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto</option>
              </select>
            </div>

            {/* Animations */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wind className="w-5 h-5 text-primary" />
                <span className="font-space text-sm uppercase tracking-wider text-foreground">Animations</span>
              </div>
              <button
                onClick={() => setSettings({ ...settings, animations: !settings.animations })}
                className={`w-12 h-6 rounded-full transition-all ${
                  settings.animations ? 'bg-primary' : 'bg-muted'
                } relative`}
              >
                <div className={`w-5 h-5 bg-foreground rounded-full transition-transform ${
                  settings.animations ? 'translate-x-6' : 'translate-x-0.5'
                }`}></div>
              </button>
            </div>

            {/* Auto Format */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 flex items-center justify-center">⚙️</span>
                <span className="font-space text-sm uppercase tracking-wider text-foreground">Auto Format</span>
              </div>
              <button
                onClick={() => setSettings({ ...settings, autoFormat: !settings.autoFormat })}
                className={`w-12 h-6 rounded-full transition-all ${
                  settings.autoFormat ? 'bg-primary' : 'bg-muted'
                } relative`}
              >
                <div className={`w-5 h-5 bg-foreground rounded-full transition-transform ${
                  settings.autoFormat ? 'translate-x-6' : 'translate-x-0.5'
                }`}></div>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-primary/30 bg-muted/30 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2 px-4 rounded-lg bg-primary text-primary-foreground font-space uppercase tracking-wider text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              Save
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2 px-4 rounded-lg border border-primary/50 text-foreground font-space uppercase tracking-wider text-sm hover:bg-primary/10 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsModal;
