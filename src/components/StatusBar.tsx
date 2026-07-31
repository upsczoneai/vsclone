import React from 'react';
import { 
  GitBranch, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Wifi, 
  Kanban,
  Code,
  Save,
  Clock
} from 'lucide-react';
import { AutoSaveStatus } from '../types';

interface StatusBarProps {
  activeFileLanguage: string;
  gitBranch: string;
  uncommittedCount: number;
  openTasksCount: number;
  autoSaveStatus: AutoSaveStatus;
  onToggleTerminal: () => void;
  onOpenKanban: () => void;
  onManualSave?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeFileLanguage,
  gitBranch,
  uncommittedCount,
  openTasksCount,
  autoSaveStatus,
  onToggleTerminal,
  onOpenKanban,
  onManualSave,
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

        {/* Debounced Auto-Save Status Badge */}
        <div 
          onClick={onManualSave}
          className="flex items-center space-x-1.5 px-2 py-0.5 rounded cursor-pointer transition-colors bg-indigo-900/60 border border-indigo-700/50 hover:border-indigo-500"
          title="Auto-save mechanism triggers 2s after inactivity. Click for manual save (⌘S)."
        >
          {autoSaveStatus.state === 'unsaved' ? (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-amber-300 font-medium">Auto-saving in 2s...</span>
            </>
          ) : autoSaveStatus.state === 'saving' ? (
            <>
              <Save className="w-3 h-3 text-indigo-300 animate-spin" />
              <span className="text-indigo-200">Saving...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300 font-medium">Auto-saved</span>
              {autoSaveStatus.lastSavedAt && (
                <span className="text-[9px] text-indigo-300/70 hidden sm:inline">({autoSaveStatus.lastSavedAt})</span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Center: Cursor Vibe AI Status */}
      <div className="flex items-center space-x-1 text-indigo-300 bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-indigo-900/80 px-2.5 py-0.5 rounded border border-indigo-500/40 shadow-sm">
        <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
        <span className="font-semibold text-[10px] bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-purple-200 to-amber-200">
          Cursor Vibe AI: Active
        </span>
      </div>

      {/* Right section: Line info, UTF-8, Language */}
      <div className="flex items-center space-x-3 text-indigo-300">
        <span className="text-[10px] text-indigo-400">⌘K Composer</span>
        <span>UTF-8</span>
        <span className="bg-indigo-900/80 px-1.5 py-0.2 rounded font-bold text-white capitalize">{activeFileLanguage}</span>
        <Wifi className="w-3 h-3 text-emerald-400" />
      </div>
    </footer>
  );
};

