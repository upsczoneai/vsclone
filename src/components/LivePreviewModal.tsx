import React, { useState } from 'react';
import { 
  X, 
  RefreshCw, 
  ExternalLink, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Sparkles, 
  CheckCircle2, 
  Code2, 
  Rocket, 
  Copy,
  Check
} from 'lucide-react';

interface LivePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeFileName: string;
}

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({
  isOpen,
  onClose,
  activeFileName,
}) => {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [counter, setCounter] = useState(42);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText('http://localhost:3000/preview');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col p-4 md:p-6 overflow-hidden select-none">
      {/* Top Address Bar & Device Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-t-xl px-4 py-2.5 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer" onClick={onClose} />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>

          <div className="flex items-center space-x-1 bg-slate-950 px-3 py-1 rounded-md border border-slate-800 text-slate-400 font-mono text-[11px] w-64 truncate">
            <span className="text-emerald-400 font-bold">https://</span>
            <span className="text-slate-200">harry-app.dev/preview</span>
          </div>

          <button onClick={handleCopyUrl} className="p-1 hover:text-white text-slate-400 rounded" title="Copy Preview URL">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`p-1.5 rounded transition-colors ${deviceMode === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            title="Desktop View"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeviceMode('tablet')}
            className={`p-1.5 rounded transition-colors ${deviceMode === 'tablet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            title="Tablet View"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`p-1.5 rounded transition-colors ${deviceMode === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            title="Mobile View"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>

        <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Rendered Canvas Screen */}
      <div className="flex-1 bg-slate-950 border-x border-b border-slate-800 rounded-b-xl overflow-auto flex items-center justify-center p-4">
        <div className={`bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 h-full flex flex-col ${
          deviceMode === 'mobile' ? 'w-[375px]' : deviceMode === 'tablet' ? 'w-[768px]' : 'w-full'
        }`}>
          {/* Mock Running Application UI */}
          <div className="flex-1 p-8 bg-slate-950 text-slate-100 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6 max-w-xl mx-auto w-full">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-lg text-white">Harry Live App</span>
                </div>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3 h-3" /> Port 3000 Ready
                </span>
              </div>

              {/* Interactive Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> Interactive State Test
                </h2>
                <p className="text-xs text-slate-400">This live preview updates in real-time as you edit code in Harry Studio.</p>

                <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-lg border border-slate-800 justify-center">
                  <button
                    onClick={() => setCounter(c => c - 1)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold"
                  >
                    - Decrement
                  </button>
                  <span className="text-2xl font-bold text-indigo-400 font-mono min-w-[3rem] text-center">{counter}</span>
                  <button
                    onClick={() => setCounter(c => c + 1)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
                  >
                    + Increment
                  </button>
                </div>
              </div>
            </div>

            <div className="text-center text-[10px] text-slate-500 font-mono border-t border-slate-800/80 pt-4">
              Running Harry Web Engine • Rendering {activeFileName}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
