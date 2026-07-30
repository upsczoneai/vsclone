import React, { useState } from 'react';
import { 
  Terminal as TerminalIcon, 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  Maximize2, 
  Minimize2, 
  X, 
  Trash2, 
  Send, 
  Zap, 
  Activity,
  Play
} from 'lucide-react';
import { BottomPanelTab, TerminalLine, ProblemItem } from '../types';

interface BottomPanelProps {
  activeTab: BottomPanelTab;
  setActiveTab: (tab: BottomPanelTab) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  terminalLines: TerminalLine[];
  onExecuteTerminalCommand: (cmd: string) => void;
  onClearTerminal: () => void;
  problems: ProblemItem[];
  onSelectProblemFile: (filePath: string) => void;
}

export const BottomPanel: React.FC<BottomPanelProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  onToggleOpen,
  terminalLines,
  onExecuteTerminalCommand,
  onClearTerminal,
  problems,
  onSelectProblemFile,
}) => {
  const [terminalInput, setTerminalInput] = useState('');

  if (!isOpen) {
    return (
      <div
        onClick={onToggleOpen}
        className="h-6 bg-slate-900 border-t border-slate-800 px-3 flex items-center justify-between text-[11px] text-slate-400 cursor-pointer hover:bg-slate-850 select-none z-10"
      >
        <div className="flex items-center space-x-3">
          <span className="flex items-center gap-1 font-mono">
            <TerminalIcon className="w-3 h-3 text-indigo-400" /> Terminal
          </span>
          <span className="flex items-center gap-1 font-mono">
            <AlertCircle className="w-3 h-3 text-amber-400" /> {problems.length} Problems
          </span>
        </div>
        <span className="text-[10px] text-slate-500">Click to expand panel</span>
      </div>
    );
  }

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;
    onExecuteTerminalCommand(terminalInput.trim());
    setTerminalInput('');
  };

  return (
    <div className="h-48 bg-slate-950 border-t border-slate-800 flex flex-col font-mono text-xs select-none z-10">
      {/* PANEL TAB BAR */}
      <div className="h-7 bg-slate-900 border-b border-slate-800 px-2 flex items-center justify-between text-slate-400 select-none">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveTab('terminal')}
            className={`px-3 py-1 text-[11px] font-medium transition-colors flex items-center gap-1 ${
              activeTab === 'terminal' ? 'bg-slate-950 text-indigo-300 border-t-2 border-t-indigo-500' : 'hover:text-slate-200'
            }`}
          >
            <TerminalIcon className="w-3 h-3 text-indigo-400" /> Terminal
          </button>
          <button
            onClick={() => setActiveTab('problems')}
            className={`px-3 py-1 text-[11px] font-medium transition-colors flex items-center gap-1 ${
              activeTab === 'problems' ? 'bg-slate-950 text-amber-300 border-t-2 border-t-amber-500' : 'hover:text-slate-200'
            }`}
          >
            <AlertCircle className="w-3 h-3 text-amber-400" /> Problems ({problems.length})
          </button>
          <button
            onClick={() => setActiveTab('output')}
            className={`px-3 py-1 text-[11px] font-medium transition-colors flex items-center gap-1 ${
              activeTab === 'output' ? 'bg-slate-950 text-cyan-300 border-t-2 border-t-cyan-500' : 'hover:text-slate-200'
            }`}
          >
            <Activity className="w-3 h-3 text-cyan-400" /> Output Log
          </button>
          <button
            onClick={() => setActiveTab('automations')}
            className={`px-3 py-1 text-[11px] font-medium transition-colors flex items-center gap-1 ${
              activeTab === 'automations' ? 'bg-slate-950 text-purple-300 border-t-2 border-t-purple-500' : 'hover:text-slate-200'
            }`}
          >
            <Zap className="w-3 h-3 text-purple-400" /> Automation Engine
          </button>
        </div>

        {/* Panel Right Actions */}
        <div className="flex items-center space-x-1">
          <button
            onClick={onClearTerminal}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
            title="Clear Console"
          >
            <Trash2 className="w-3 h-3" />
          </button>
          <button
            onClick={onToggleOpen}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
            title="Collapse Panel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* PANEL CONTENT BODY */}
      <div className="flex-1 overflow-y-auto p-2 bg-slate-950 font-mono text-[11px] leading-relaxed">
        {/* 1. TERMINAL TAB */}
        {activeTab === 'terminal' && (
          <div className="flex flex-col h-full space-y-2">
            <div className="flex-1 overflow-y-auto space-y-1">
              {terminalLines.map((line) => (
                <div key={line.id} className="flex items-start gap-1.5">
                  <span className="text-slate-600 select-none">[{line.timestamp}]</span>
                  <span className={`whitespace-pre-wrap ${
                    line.type === 'input' ? 'text-indigo-300 font-bold' :
                    line.type === 'error' ? 'text-red-400' :
                    line.type === 'success' ? 'text-emerald-400' :
                    line.type === 'system' ? 'text-purple-300' : 'text-slate-300'
                  }`}>
                    {line.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Terminal Input */}
            <form onSubmit={handleTerminalSubmit} className="flex items-center gap-2 pt-1 border-t border-slate-900">
              <span className="text-emerald-400 font-bold">harry@studio:~$</span>
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="Type command (e.g. npm run test, python server/api.py, help)..."
                className="flex-1 bg-transparent text-slate-200 border-none outline-none font-mono text-xs placeholder-slate-600"
              />
            </form>
          </div>
        )}

        {/* 2. PROBLEMS TAB */}
        {activeTab === 'problems' && (
          <div className="space-y-1">
            {problems.map((prob) => (
              <div
                key={prob.id}
                onClick={() => onSelectProblemFile(prob.file)}
                className="p-1.5 bg-slate-900/60 hover:bg-slate-900 rounded border border-slate-800/80 cursor-pointer flex items-center justify-between text-[11px] text-slate-300 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <AlertCircle className={`w-3.5 h-3.5 ${prob.severity === 'error' ? 'text-red-400' : 'text-amber-400'}`} />
                  <span className="font-semibold text-slate-200">{prob.message}</span>
                  <span className="text-slate-500 font-mono text-[10px]">[{prob.code}]</span>
                </div>
                <span className="text-indigo-400 hover:underline font-mono text-[10px]">
                  {prob.file}:{prob.line}:{prob.column}
                </span>
              </div>
            ))}
            {problems.length === 0 && (
              <div className="text-slate-500 italic py-4 text-center">No code syntax errors or warnings detected in workspace.</div>
            )}
          </div>
        )}

        {/* 3. OUTPUT TAB */}
        {activeTab === 'output' && (
          <div className="space-y-1 text-slate-400">
            <div className="text-emerald-400">[INFO] Vite v6.2.3 dev server running on http://0.0.0.0:3000</div>
            <div className="text-indigo-400">[INFO] Gemini AI Agent connection established securely (gemini-3.6-flash).</div>
            <div className="text-slate-300">[BUILD] ESBuild bundled server.ts in 42ms.</div>
            <div className="text-purple-300">[PM] Kanban task synchronization active.</div>
          </div>
        )}

        {/* 4. AUTOMATION ENGINE LOGS */}
        {activeTab === 'automations' && (
          <div className="space-y-1 text-slate-300">
            <div className="flex items-center gap-2 text-purple-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>[AUTOMATION] Prettier code formatter executed on save.</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>[AUTOMATION] Vitest auto-runner checked 4 test cases — 100% Passed.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
