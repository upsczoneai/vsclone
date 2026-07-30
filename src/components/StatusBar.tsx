import React from 'react';
import { 
  GitBranch, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Wifi, 
  Kanban,
  Code
} from 'lucide-react';

interface StatusBarProps {
  activeFileLanguage: string;
  gitBranch: string;
  uncommittedCount: number;
  openTasksCount: number;
  onToggleTerminal: () => void;
  onOpenKanban: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeFileLanguage,
  gitBranch,
  uncommittedCount,
  openTasksCount,
  onToggleTerminal,
  onOpenKanban,
}) => {
  return (
    <footer className="h-6 bg-indigo-950 border-t border-indigo-900/60 px-3 flex items-center justify-between text-[11px] text-indigo-200 select-none font-mono z-20">
      {/* Left section: Git branch, errors, tasks */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1 hover:text-white cursor-pointer" onClick={onToggleTerminal}>
          <GitBranch className="w-3 h-3 text-indigo-400" />
          <span>{gitBranch}*</span>
          {uncommittedCount > 0 && (
            <span className="text-[10px] bg-indigo-800 text-indigo-100 px-1 rounded">
              +{uncommittedCount}
            </span>
          )}
        </div>

        <button
          onClick={onOpenKanban}
          className="flex items-center space-x-1 hover:text-white text-purple-300 cursor-pointer"
        >
          <Kanban className="w-3 h-3 text-purple-400" />
          <span>{openTasksCount} Tasks</span>
        </button>

        <div className="flex items-center space-x-1 hover:text-white cursor-pointer" onClick={onToggleTerminal}>
          <AlertCircle className="w-3 h-3 text-emerald-400" />
          <span>0 Errors</span>
        </div>
      </div>

      {/* Center: Harry AI Status */}
      <div className="flex items-center space-x-1 text-indigo-300 bg-indigo-900/40 px-2 py-0.2 rounded border border-indigo-700/50">
        <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
        <span className="font-semibold text-[10px]">Harry AI Engine: Ready</span>
      </div>

      {/* Right section: Line info, UTF-8, Language */}
      <div className="flex items-center space-x-3 text-indigo-300">
        <span>Ln 1, Col 1</span>
        <span>UTF-8</span>
        <span className="bg-indigo-900/80 px-1.5 py-0.2 rounded font-bold text-white capitalize">{activeFileLanguage}</span>
        <Wifi className="w-3 h-3 text-emerald-400" />
      </div>
    </footer>
  );
};
