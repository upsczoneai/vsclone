import React from 'react';
import { 
  Files, 
  Search, 
  GitBranch, 
  PlaySquare, 
  Blocks, 
  Kanban, 
  Sparkles, 
  Settings,
  Bell,
  UserCheck
} from 'lucide-react';
import { SidebarTab } from '../types';

interface ActivityBarProps {
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
  uncommittedChangesCount: number;
  openTasksCount: number;
}

export const ActivityBar: React.FC<ActivityBarProps> = ({
  activeTab,
  setActiveTab,
  uncommittedChangesCount,
  openTasksCount,
}) => {
  const topNavItems: Array<{ id: SidebarTab; label: string; icon: any; badge?: number }> = [
    { id: 'explorer', label: 'Explorer (Ctrl+Shift+E)', icon: Files },
    { id: 'search', label: 'Search (Ctrl+Shift+F)', icon: Search },
    { id: 'git', label: 'Source Control (Ctrl+Shift+G)', icon: GitBranch, badge: uncommittedChangesCount },
    { id: 'debug', label: 'Run & Debug (Ctrl+Shift+D)', icon: PlaySquare },
    { id: 'extensions', label: 'Extensions (Ctrl+Shift+X)', icon: Blocks },
    { id: 'project_management', label: 'Kanban PM & Sprints', icon: Kanban, badge: openTasksCount },
    { id: 'ai_assistant', label: 'Harry AI Copilot', icon: Sparkles },
  ];

  return (
    <aside className="w-12 bg-slate-950 border-r border-slate-800 flex flex-col justify-between items-center py-2 select-none z-10">
      {/* Top Main Navigation Tabs */}
      <div className="flex flex-col space-y-1 w-full items-center">
        {topNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative p-2.5 rounded-lg transition-all group flex items-center justify-center ${
                isActive
                  ? 'text-indigo-400 bg-indigo-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'
              }`}
              title={item.label}
            >
              {/* Active Indicator Bar */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-indigo-500 rounded-r" />
              )}
              
              <Icon className={`w-5 h-5 ${item.id === 'ai_assistant' ? 'text-indigo-400' : ''}`} />

              {/* Badge Counter if any */}
              {item.badge && item.badge > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center shadow-sm border border-slate-900">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Bottom Actions: Notifications, Account, Settings */}
      <div className="flex flex-col space-y-1 w-full items-center">
        <button
          onClick={() => setActiveTab('settings')}
          className={`relative p-2.5 rounded-lg transition-all flex items-center justify-center ${
            activeTab === 'settings'
              ? 'text-indigo-400 bg-indigo-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'
          }`}
          title="Settings (Ctrl+,)"
        >
          {activeTab === 'settings' && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-indigo-500 rounded-r" />
          )}
          <Settings className="w-5 h-5" />
        </button>

        <div className="pt-1 border-t border-slate-800/80 w-8 flex justify-center">
          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold border border-slate-700 shadow-sm" title="Satendra (Lead Developer)">
            S
          </div>
        </div>
      </div>
    </aside>
  );
};
