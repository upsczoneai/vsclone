import React, { useState } from 'react';
import { 
  Kanban, 
  Plus, 
  Sparkles, 
  Clock, 
  Tag, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  FileCode, 
  X, 
  Zap, 
  Calendar, 
  BarChart3, 
  Layers, 
  Trash2,
  ListPlus,
  Play
} from 'lucide-react';
import { Task, Sprint, AutomationRule } from '../types';

interface ProjectManagementBoardProps {
  tasks: Task[];
  sprints: Sprint[];
  automations: AutomationRule[];
  onUpdateTaskStatus: (taskId: string, newStatus: Task['status']) => void;
  onAddTask: (task: Partial<Task>) => void;
  onDeleteTask: (taskId: string) => void;
  onGenerateTasksWithAi: (prompt: string) => Promise<void>;
  onOpenFileByPath: (path: string) => void;
  onToggleAutomation: (id: string) => void;
  isAiGenerating: boolean;
  onClose: () => void;
}

export const ProjectManagementBoard: React.FC<ProjectManagementBoardProps> = ({
  tasks,
  sprints,
  automations,
  onUpdateTaskStatus,
  onAddTask,
  onDeleteTask,
  onGenerateTasksWithAi,
  onOpenFileByPath,
  onToggleAutomation,
  isAiGenerating,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'board' | 'sprint' | 'automations'>('board');
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showAiPromptModal, setShowAiPromptModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  // Form state for manual new task
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<Task['priority']>('medium');
  const [newCategory, setNewCategory] = useState<Task['category']>('feature');
  const [newAssignee, setNewAssignee] = useState('Satendra');
  const [newHours, setNewHours] = useState(3);

  const columns: Array<{ id: Task['status']; label: string; color: string }> = [
    { id: 'todo', label: 'To Do', color: 'border-slate-700 bg-slate-900/60' },
    { id: 'in_progress', label: 'In Progress', color: 'border-indigo-500/40 bg-indigo-950/20' },
    { id: 'code_review', label: 'Code Review', color: 'border-purple-500/40 bg-purple-950/20' },
    { id: 'done', label: 'Done', color: 'border-emerald-500/40 bg-emerald-950/20' },
  ];

  const activeSprint = sprints[0];
  const completedTasksCount = tasks.filter(t => t.status === 'done').length;
  const progressPercent = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle.trim(),
      description: newDesc.trim() || 'No description provided.',
      status: 'todo',
      priority: newPriority,
      category: newCategory,
      assignee: newAssignee,
      estimatedHours: newHours,
      tags: [newCategory, newPriority],
    });
    setNewTitle('');
    setNewDesc('');
    setShowNewTaskModal(false);
  };

  const handleAiTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    await onGenerateTasksWithAi(aiPrompt.trim());
    setAiPrompt('');
    setShowAiPromptModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col p-4 md:p-6 overflow-hidden select-none">
      {/* HEADER BAR */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-purple-600/20 text-purple-400 rounded-xl border border-purple-500/30">
            <Kanban className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Harry Project Management Studio
              <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-normal">
                Sprint 14 Active
              </span>
            </h1>
            <p className="text-xs text-slate-400">Streamline developer tasks, backlog automation, and sprint velocity</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAiPromptModal(true)}
            className="px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white font-medium rounded-lg text-xs transition-opacity flex items-center gap-1.5 shadow-md shadow-indigo-500/20"
          >
            <Sparkles className="w-4 h-4" /> AI Generate Tasks
          </button>
          <button
            onClick={() => setShowNewTaskModal(true)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-lg text-xs transition-colors flex items-center gap-1.5 border border-slate-700"
          >
            <Plus className="w-4 h-4 text-purple-400" /> New Task
          </button>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-colors border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* SPRINT & METRICS BAR */}
      <div className="py-3 px-4 my-3 bg-slate-900/80 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-slate-300 font-semibold">
            <Calendar className="w-4 h-4 text-purple-400" />
            <span>{activeSprint.name}</span>
          </div>
          <div className="text-slate-400 text-[11px] hidden md:inline">
            Goal: <span className="text-slate-200">{activeSprint.goal}</span>
          </div>
        </div>

        {/* Velocity Progress Bar */}
        <div className="flex items-center space-x-3">
          <div className="text-slate-400 font-medium">
            Sprint Progress: <span className="text-purple-300 font-bold">{completedTasksCount}/{tasks.length} ({progressPercent}%)</span>
          </div>
          <div className="w-32 h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* VIEW NAVIGATION TABS */}
      <div className="flex space-x-2 border-b border-slate-800 mb-4 text-xs">
        <button
          onClick={() => setActiveTab('board')}
          className={`px-4 py-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'board' ? 'border-purple-500 text-purple-300' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Kanban className="w-3.5 h-3.5" /> Interactive Kanban
        </button>
        <button
          onClick={() => setActiveTab('sprint')}
          className={`px-4 py-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'sprint' ? 'border-purple-500 text-purple-300' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" /> Velocity & Analytics
        </button>
        <button
          onClick={() => setActiveTab('automations')}
          className={`px-4 py-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'automations' ? 'border-purple-500 text-purple-300' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" /> Developer Workflow Automations
        </button>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto">
        {/* 1. KANBAN BOARD */}
        {activeTab === 'board' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 h-full">
            {columns.map((col) => {
              const columnTasks = tasks.filter((t) => t.status === col.id);
              return (
                <div key={col.id} className={`p-3 rounded-xl border flex flex-col h-full bg-slate-900/40 ${col.color}`}>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
                    <span className="font-bold text-slate-200 text-sm">{col.label}</span>
                    <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-xs rounded-full font-mono">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                    {columnTasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl space-y-2 shadow-sm hover:shadow-indigo-500/10 transition-all group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-slate-100 text-xs leading-snug">{task.title}</h3>
                          <button
                            onClick={() => onDeleteTask(task.id)}
                            className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                            title="Delete Task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{task.description}</p>

                        {/* Code Reference Link */}
                        {task.codeRef && (
                          <button
                            onClick={() => onOpenFileByPath(task.codeRef!)}
                            className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1 font-mono bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20"
                          >
                            <FileCode className="w-3 h-3" /> {task.codeRef}
                          </button>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px]">
                          <span className={`px-1.5 py-0.5 rounded font-semibold capitalize ${
                            task.priority === 'urgent' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                            task.priority === 'high' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}>
                            {task.priority}
                          </span>

                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span className="text-slate-400 font-mono">{task.estimatedHours}h</span>
                          </div>
                        </div>

                        {/* Move Status Controls */}
                        <div className="pt-2 flex justify-between gap-1 text-[10px]">
                          <select
                            value={task.status}
                            onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as Task['status'])}
                            className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded px-1.5 py-0.5 cursor-pointer focus:outline-none focus:border-purple-500"
                          >
                            <option value="todo">Move to To Do</option>
                            <option value="in_progress">Move to In Progress</option>
                            <option value="code_review">Move to Code Review</option>
                            <option value="done">Move to Done</option>
                          </select>
                        </div>
                      </div>
                    ))}
                    {columnTasks.length === 0 && (
                      <div className="text-center py-8 text-slate-600 text-xs italic">No cards in this column</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. SPRINT ANALYTICS */}
        {activeTab === 'sprint' && (
          <div className="space-y-4 max-w-4xl mx-auto text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 font-medium">Total Backlog Estimated</div>
                <div className="text-2xl font-bold text-indigo-400">{tasks.reduce((sum, t) => sum + t.estimatedHours, 0)} hours</div>
              </div>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 font-medium">Completed Point Velocity</div>
                <div className="text-2xl font-bold text-emerald-400">{completedTasksCount * 5} pts</div>
              </div>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400 font-medium">AI Automation Coverage</div>
                <div className="text-2xl font-bold text-purple-400">92%</div>
              </div>
            </div>

            <div className="p-5 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-purple-400" /> Sprint Burn-Down & Velocity
              </h3>
              <p className="text-slate-400">Harry IDE automatically tracks developer commit velocity and AI-assisted task resolution times.</p>
              <div className="h-40 bg-slate-950 rounded-lg border border-slate-800 p-4 flex items-end justify-between gap-3">
                {[60, 48, 35, 24, 12, 5].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t transition-all"
                      style={{ height: `${val}%` }}
                    />
                    <span className="text-[10px] text-slate-500 font-mono">Day {idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. AUTOMATION RULES */}
        {activeTab === 'automations' && (
          <div className="space-y-4 max-w-4xl mx-auto text-xs">
            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Developer Automation Triggers
              </h3>
              <p className="text-slate-400">Streamline repetitive coding tasks by enabling smart workspace automations.</p>

              <div className="space-y-2">
                {automations.map((rule) => (
                  <div key={rule.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-200 text-xs">{rule.trigger}</div>
                      <div className="text-slate-400 text-[11px]">{rule.action}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">Triggered {rule.count} times this sprint</div>
                    </div>

                    <button
                      onClick={() => onToggleAutomation(rule.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        rule.enabled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-500 border border-slate-700'
                      }`}
                    >
                      {rule.enabled ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: MANUAL NEW TASK */}
      {showNewTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={handleCreateTaskSubmit} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-bold text-white">Create Developer Task</h2>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Task Title (e.g. Implement OAuth Flow)"
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-white focus:outline-none focus:border-purple-500"
            />
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Task description..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-white focus:outline-none focus:border-purple-500"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-slate-400 text-[10px]">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 text-[10px]">Hours</label>
                <input
                  type="number"
                  value={newHours}
                  onChange={(e) => setNewHours(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewTaskModal(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-purple-600 text-white font-medium rounded text-xs"
              >
                Add Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: AI GENERATE TASKS */}
      {showAiPromptModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form onSubmit={handleAiTaskSubmit} className="w-full max-w-lg bg-slate-900 border border-indigo-500/40 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 text-indigo-300 font-bold text-sm">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-spin-slow" />
              <span>Harry AI Project Manager</span>
            </div>
            <p className="text-xs text-slate-400">Describe what feature or bug fix you are working on, and Harry AI will auto-generate actionable Kanban tasks.</p>
            <textarea
              required
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Build an admin analytics dashboard with real-time chart export and filter controls..."
              rows={4}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAiPromptModal(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAiGenerating}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded text-xs flex items-center gap-1.5"
              >
                {isAiGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Generate Tasks
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
