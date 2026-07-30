import React from 'react';
import { 
  Sparkles, 
  Terminal, 
  Search, 
  SlidersHorizontal, 
  Play, 
  Layers, 
  Kanban,
  Zap,
  Moon,
  Sun,
  Code
} from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderBarProps {
  onOpenCommandPalette: () => void;
  onOpenLivePreview: () => void;
  activeSidebarTab: string;
  setActiveSidebarTab: (tab: any) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  activeFile: string | null;
  onQuickRun: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  onOpenCommandPalette,
  onOpenLivePreview,
  activeSidebarTab,
  setActiveSidebarTab,
  theme,
  setTheme,
  activeFile,
  onQuickRun
}) => {
  const toggleTheme = () => {
    if (theme === 'vs-dark') setTheme('vs-light');
    else if (theme === 'vs-light') setTheme('monokai');
    else if (theme === 'monokai') setTheme('dracula');
    else setTheme('vs-dark');
  };

  return (
    <header className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 text-xs select-none z-20">
      {/* Left section: Logo & App Title */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 font-bold tracking-tight text-white cursor-pointer" onClick={() => setActiveSidebarTab('explorer')}>
          <div className="w-6 h-6 rounded bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/30">
            <Code className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-purple-200 to-white">
            Harry <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.2 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30 font-normal">IDE & PM</span>
          </span>
        </div>

        {/* Menu Items */}
        <nav className="hidden md:flex items-center space-x-2 text-slate-400">
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors">File</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors">Edit</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors">Selection</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors">View</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors" onClick={() => setActiveSidebarTab('git')}>Go</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors" onClick={onQuickRun}>Run</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors" onClick={() => setActiveSidebarTab('project_management')}>Project</button>
          <button className="hover:text-slate-200 px-1.5 py-0.5 rounded hover:bg-slate-800 transition-colors" onClick={() => setActiveSidebarTab('ai_assistant')}>Harry AI</button>
        </nav>
      </div>

      {/* Center section: Command Palette Trigger / Active File Breadcrumb */}
      <div className="flex-1 max-w-md mx-4">
        <button
          onClick={onOpenCommandPalette}
          className="w-full h-6 px-3 bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-indigo-500/40 rounded-md text-slate-400 hover:text-slate-200 flex items-center justify-between transition-all group"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Search className="w-3 h-3 text-slate-500 group-hover:text-indigo-400" />
            <span className="truncate">{activeFile ? `Harry Studio — ${activeFile}` : 'Search commands, files, AI actions...'}</span>
          </span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.2 bg-slate-800 border border-slate-700 text-[10px] text-slate-400 rounded font-mono">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right section: Quick Action Controls & AI Status */}
      <div className="flex items-center space-x-2">
        {/* Project Management Switcher */}
        <button
          onClick={() => setActiveSidebarTab(activeSidebarTab === 'project_management' ? 'explorer' : 'project_management')}
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
            activeSidebarTab === 'project_management'
              ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
              : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border border-slate-700/50'
          }`}
          title="Open Kanban Project Management"
        >
          <Kanban className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden lg:inline">Kanban PM</span>
        </button>

        {/* Live App Preview */}
        <button
          onClick={onOpenLivePreview}
          className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded text-xs transition-colors font-medium"
          title="Launch Live App Preview"
        >
          <Play className="w-3 h-3 fill-emerald-400 text-emerald-400" />
          <span>Preview</span>
        </button>

        {/* Harry AI Copilot Toggle */}
        <button
          onClick={() => setActiveSidebarTab('ai_assistant')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors font-medium ${
            activeSidebarTab === 'ai_assistant'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/40'
              : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
          }`}
          title="Harry AI Assistant"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-pulse" />
          <span className="hidden sm:inline">Harry AI</span>
        </button>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition-colors"
          title={`Current theme: ${theme}. Click to cycle.`}
        >
          {theme === 'vs-light' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-300" />}
        </button>
      </div>
    </header>
  );
};
