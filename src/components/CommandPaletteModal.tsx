import React, { useState } from 'react';
import { 
  Search, 
  FileCode, 
  Sparkles, 
  Kanban, 
  Play, 
  Terminal, 
  X, 
  Zap, 
  Settings, 
  GitBranch, 
  Bug, 
  Wand2 
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCommand: (cmdId: string) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onSelectCommand,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const commands = [
    { id: 'open_preview', label: 'Harry: Open Live Application Preview', icon: Play, category: 'View' },
    { id: 'open_kanban', label: 'Harry: Open Interactive Kanban Project Board', icon: Kanban, category: 'Project' },
    { id: 'ai_refactor', label: 'Harry AI: Refactor Active File', icon: Sparkles, category: 'AI' },
    { id: 'ai_fix_bugs', label: 'Harry AI: Identify and Fix Bugs in Code', icon: Bug, category: 'AI' },
    { id: 'ai_generate_tests', label: 'Harry AI: Generate Comprehensive Unit Tests', icon: Wand2, category: 'AI' },
    { id: 'ai_gen_tasks', label: 'Harry AI: Auto-Generate Kanban Tasks from Prompt', icon: Zap, category: 'Project' },
    { id: 'git_commit', label: 'Git: Stage and Commit Changes', icon: GitBranch, category: 'Source Control' },
    { id: 'toggle_terminal', label: 'Terminal: Toggle Bottom Console Panel', icon: Terminal, category: 'View' },
    { id: 'open_settings', label: 'Preferences: Change Studio Theme & Settings', icon: Settings, category: 'Preferences' },
  ];

  const filteredCommands = commands.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4 select-none">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Header */}
        <div className="p-3 border-b border-slate-800 flex items-center space-x-2">
          <Search className="w-4 h-4 text-indigo-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search workspace..."
            className="flex-1 bg-transparent text-slate-100 text-xs focus:outline-none placeholder-slate-500 font-mono"
          />
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-white rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredCommands.map((cmd) => {
            const Icon = cmd.icon;
            return (
              <div
                key={cmd.id}
                onClick={() => {
                  onSelectCommand(cmd.id);
                  onClose();
                }}
                className="p-2 bg-slate-900 hover:bg-indigo-600/20 hover:border-indigo-500/40 border border-transparent rounded-lg cursor-pointer flex items-center justify-between text-xs text-slate-200 transition-colors group"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1 bg-slate-800 rounded group-hover:bg-indigo-600 group-hover:text-white text-slate-400 transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-medium text-slate-200 group-hover:text-indigo-200">{cmd.label}</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {cmd.category}
                </span>
              </div>
            );
          })}
          {filteredCommands.length === 0 && (
            <div className="p-4 text-center text-slate-500 text-xs italic">No matching commands found.</div>
          )}
        </div>
      </div>
    </div>
  );
};
