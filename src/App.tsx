import React, { useState, useEffect, useRef } from 'react';
import { 
  FileNode, 
  SidebarTab, 
  BottomPanelTab, 
  Task, 
  Sprint, 
  AutomationRule, 
  Extension, 
  GitCommit, 
  ProblemItem, 
  TerminalLine, 
  ChatMessage, 
  ThemeMode,
  AutoSaveStatus 
} from './types';
import { 
  initialFileTree, 
  initialTasks, 
  initialSprints, 
  initialAutomations, 
  initialExtensions, 
  initialGitCommits, 
  initialProblems 
} from './data/initialData';
import { HeaderBar } from './components/HeaderBar';
import { ActivityBar } from './components/ActivityBar';
import { Sidebar } from './components/Sidebar';
import { CodeEditor } from './components/CodeEditor';
import { BottomPanel } from './components/BottomPanel';
import { StatusBar } from './components/StatusBar';
import { ProjectManagementBoard } from './components/ProjectManagementBoard';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { LivePreviewModal } from './components/LivePreviewModal';

export default function App() {
  // 1. Files & Tabs State
  const [files, setFiles] = useState<FileNode[]>(initialFileTree);
  const [openFileIds, setOpenFileIds] = useState<string[]>(['file-app-tsx', 'file-utils-ts']);
  const [activeFileId, setActiveFileId] = useState<string | null>('file-app-tsx');

  // 2. Navigation & View State
  const [activeSidebarTab, setActiveSidebarTab] = useState<SidebarTab>('explorer');
  const [isBottomPanelOpen, setIsBottomPanelOpen] = useState(true);
  const [bottomPanelTab, setBottomPanelTab] = useState<BottomPanelTab>('terminal');
  const [theme, setTheme] = useState<ThemeMode>('vs-dark');

  // 3. Modals State
  const [showKanban, setShowKanban] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // 4. Project Management & Workspace Data
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [sprints, setSprints] = useState<Sprint[]>(initialSprints);
  const [automations, setAutomations] = useState<AutomationRule[]>(initialAutomations);
  const [extensions, setExtensions] = useState<Extension[]>(initialExtensions);
  const [gitCommits, setGitCommits] = useState<GitCommit[]>(initialGitCommits);
  const [problems, setProblems] = useState<ProblemItem[]>(initialProblems);

  // 5. Terminal Lines
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    {
      id: 't-1',
      type: 'system',
      text: 'Harry Studio v1.0.0 Dev Environment Initialized.',
      timestamp: '11:05:00',
    },
    {
      id: 't-2',
      type: 'success',
      text: 'Server listening on http://0.0.0.0:3000 (Vite + Express)',
      timestamp: '11:05:01',
    },
    {
      id: 't-3',
      type: 'output',
      text: 'Type "help" to list available terminal commands.',
      timestamp: '11:05:02',
    },
  ]);

  // 6. Harry AI Chat Assistant
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      role: 'assistant',
      content: 'Hello! I am Harry AI, your intelligent coding assistant & project manager. I can help refactor code, generate unit tests, fix bugs, or auto-generate Kanban tasks for your project.',
      timestamp: '11:05:00',
    },
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Flattened file lookup helper
  const getAllFiles = (nodes: FileNode[]): FileNode[] => {
    let result: FileNode[] = [];
    for (const node of nodes) {
      if (node.type === 'file') {
        result.push(node);
      }
      if (node.children) {
        result = result.concat(getAllFiles(node.children));
      }
    }
    return result;
  };

  const allFilesList = getAllFiles(files);
  const openFilesList = allFilesList.filter(f => openFileIds.includes(f.id));
  const activeFile = allFilesList.find(f => f.id === activeFileId) || null;

  // Keybindings listener (⌘K, ⌘P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 7. Debounced Auto-Save Mechanism State (2s Inactivity)
  const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>({
    state: 'saved',
    lastSavedAt: new Date().toLocaleTimeString(),
    activeFileId: 'file-app-tsx',
    pendingChangesCount: 0,
  });
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // File system mutation handlers with 2s debounced auto-save
  const handleSelectFile = (fileId: string) => {
    if (!openFileIds.includes(fileId)) {
      setOpenFileIds(prev => [...prev, fileId]);
    }
    setActiveFileId(fileId);
  };

  const handleCloseTab = (fileId: string) => {
    const remaining = openFileIds.filter(id => id !== fileId);
    setOpenFileIds(remaining);
    if (activeFileId === fileId) {
      setActiveFileId(remaining.length > 0 ? remaining[remaining.length - 1] : null);
    }
  };

  // Immediate save helper
  const handleManualSave = () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }

    setFiles(prevNodes => {
      const markSavedRecursive = (nodes: FileNode[]): FileNode[] => {
        return nodes.map(node => {
          if (node.id === activeFileId) {
            return { ...node, isModified: false };
          }
          if (node.children) {
            return { ...node, children: markSavedRecursive(node.children) };
          }
          return node;
        });
      };
      return markSavedRecursive(prevNodes);
    });

    const savedTime = new Date().toLocaleTimeString();
    setAutoSaveStatus({
      state: 'saved',
      lastSavedAt: savedTime,
      activeFileId,
      pendingChangesCount: 0,
    });

    setTerminalLines(prev => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        type: 'success',
        text: `[SAVED] Manually persisted file changes to storage system (${savedTime}).`,
        timestamp: savedTime,
      },
    ]);
  };

  const handleContentChange = (fileId: string, newContent: string) => {
    // 1. Instantly update file content in React state for zero-latency typing
    const updateRecursive = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.id === fileId) {
          return { ...node, content: newContent, isModified: true };
        }
        if (node.children) {
          return { ...node, children: updateRecursive(node.children) };
        }
        return node;
      });
    };
    setFiles(prev => updateRecursive(prev));

    // 2. Set state to unsaved
    setAutoSaveStatus(prev => ({
      state: 'unsaved',
      lastSavedAt: prev.lastSavedAt,
      activeFileId: fileId,
      pendingChangesCount: prev.pendingChangesCount + 1,
    }));

    // 3. Reset 2-second inactivity timer (Debounced Auto-Save)
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      // 2 seconds of inactivity reached! Persist file state
      setFiles(prevNodes => {
        const markSavedRecursive = (nodes: FileNode[]): FileNode[] => {
          return nodes.map(node => {
            if (node.id === fileId) {
              return { ...node, isModified: false };
            }
            if (node.children) {
              return { ...node, children: markSavedRecursive(node.children) };
            }
            return node;
          });
        };
        return markSavedRecursive(prevNodes);
      });

      const savedTime = new Date().toLocaleTimeString();
      setAutoSaveStatus({
        state: 'saved',
        lastSavedAt: savedTime,
        activeFileId: fileId,
        pendingChangesCount: 0,
      });

      // Log auto-save event to Bottom Panel Terminal & Output
      const targetFileNode = allFilesList.find(f => f.id === fileId);
      const fileName = targetFileNode?.name || fileId;

      setTerminalLines(prev => [
        ...prev,
        {
          id: `t-${Date.now()}`,
          type: 'success',
          text: `[AUTO-SAVE] 2s inactivity trigger — Automatically persisted state of ${fileName}`,
          timestamp: savedTime,
        },
      ]);
    }, 2000); // 2000ms debounced inactivity delay
  };


  const handleCreateFile = (parentPath: string, name: string) => {
    const newFile: FileNode = {
      id: `file-${Date.now()}`,
      name,
      type: 'file',
      path: `${parentPath}/${name}`,
      language: name.endsWith('.py') ? 'python' : name.endsWith('.json') ? 'json' : 'typescript',
      content: `// New file created in Harry Studio\nexport default function ${name.replace(/\.[^/.]+$/, '')}() {\n  return <div>New Component</div>;\n}\n`,
      isModified: true,
    };

    const addToParent = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.type === 'folder' && node.path === parentPath) {
          return { ...node, children: [...(node.children || []), newFile] };
        }
        if (node.children) {
          return { ...node, children: addToParent(node.children) };
        }
        return node;
      });
    };

    if (parentPath === '/src' || parentPath === '/') {
      setFiles(prev => [...prev, newFile]);
    } else {
      setFiles(prev => addToParent(prev));
    }

    handleSelectFile(newFile.id);
  };

  const handleCreateFolder = (parentPath: string, name: string) => {
    const newFolder: FileNode = {
      id: `folder-${Date.now()}`,
      name,
      type: 'folder',
      path: `${parentPath}/${name}`,
      children: [],
    };
    setFiles(prev => [...prev, newFolder]);
  };

  const handleDeleteNode = (id: string) => {
    const deleteRecursive = (nodes: FileNode[]): FileNode[] => {
      return nodes
        .filter(node => node.id !== id)
        .map(node => {
          if (node.children) {
            return { ...node, children: deleteRecursive(node.children) };
          }
          return node;
        });
    };
    setFiles(prev => deleteRecursive(prev));
    handleCloseTab(id);
  };

  // Task management
  const handleUpdateTaskStatus = (taskId: string, newStatus: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleAddTask = (partialTask: Partial<Task>) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: partialTask.title || 'Untitled Task',
      description: partialTask.description || '',
      status: partialTask.status || 'todo',
      priority: partialTask.priority || 'medium',
      category: partialTask.category || 'feature',
      assignee: partialTask.assignee || 'Satendra',
      estimatedHours: partialTask.estimatedHours || 3,
      tags: partialTask.tags || ['General'],
      createdAt: new Date().toISOString().split('T')[0],
      codeRef: partialTask.codeRef,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleOpenFileByPath = (path: string) => {
    const match = allFilesList.find(f => f.path === path);
    if (match) {
      handleSelectFile(match.id);
      setShowKanban(false);
    }
  };

  // Extension toggle
  const handleToggleExtension = (id: string) => {
    setExtensions(prev => prev.map(ext => ext.id === id ? { ...ext, installed: !ext.installed } : ext));
  };

  // Git Commit action
  const handleCommitChanges = (msg: string) => {
    const newCommit: GitCommit = {
      id: `commit-${Date.now()}`,
      hash: Math.random().toString(16).substring(2, 9),
      message: msg,
      author: 'Satendra <satendraitihasvala@gmail.com>',
      date: 'Just now',
    };
    setGitCommits(prev => [newCommit, ...prev]);

    // Add log line to terminal
    setTerminalLines(prev => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        type: 'success',
        text: `[git] Committed changes: ${msg} (${newCommit.hash})`,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  // Terminal command handler
  const handleExecuteTerminalCommand = (cmd: string) => {
    const time = new Date().toLocaleTimeString();
    const inputLine: TerminalLine = { id: `t-${Date.now()}`, type: 'input', text: cmd, timestamp: time };

    let responseLine: TerminalLine;
    const lower = cmd.toLowerCase().trim();

    if (lower === 'clear') {
      setTerminalLines([]);
      return;
    } else if (lower === 'help') {
      responseLine = {
        id: `t-${Date.now() + 1}`,
        type: 'system',
        text: `Available Harry CLI Commands:
  - npm run dev / npm test / npm run build
  - python server/api.py
  - git status / git log
  - ai task generate "description"
  - clear / help`,
        timestamp: time,
      };
    } else if (lower.startsWith('npm test') || lower === 'test') {
      responseLine = {
        id: `t-${Date.now() + 1}`,
        type: 'success',
        text: `✓ Vitest Runner: 4 test suites passed (100% code coverage).`,
        timestamp: time,
      };
    } else if (lower.startsWith('python')) {
      responseLine = {
        id: `t-${Date.now() + 1}`,
        type: 'output',
        text: `[Python Output] Analytics processing complete: {"status": "success", "processed_at": ${Math.floor(Date.now() / 1000)}}`,
        timestamp: time,
      };
    } else if (lower.startsWith('git status')) {
      responseLine = {
        id: `t-${Date.now() + 1}`,
        type: 'output',
        text: `On branch main\nYour branch is up to date with 'origin/main'.\nModified files: src/App.tsx, src/math.ts`,
        timestamp: time,
      };
    } else if (lower.startsWith('ai task generate')) {
      const prompt = cmd.replace('ai task generate', '').trim().replace(/^"/, '').replace(/"$/, '');
      handleGenerateTasksWithAi(prompt || 'Build feature');
      responseLine = {
        id: `t-${Date.now() + 1}`,
        type: 'system',
        text: `[Harry AI] Generating project tasks for prompt: "${prompt}"...`,
        timestamp: time,
      };
    } else {
      responseLine = {
        id: `t-${Date.now() + 1}`,
        type: 'output',
        text: `Executed: ${cmd}`,
        timestamp: time,
      };
    }

    setTerminalLines(prev => [...prev, inputLine, responseLine]);
  };

  // Harry AI Assistant API Communication
  const handleSendChatMessage = async (msgText: string) => {
    const time = new Date().toLocaleTimeString();
    const userMsg: ChatMessage = { id: `msg-${Date.now()}`, role: 'user', content: msgText, timestamp: time };
    setChatMessages(prev => [...prev, userMsg]);
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg].map(m => ({ role: m.role, content: m.content })),
          activeFile: activeFile?.name,
          fileContent: activeFile?.content,
        }),
      });

      const data = await res.json();
      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: data.text || data.fallback || 'Response processed.',
        timestamp: new Date().toLocaleTimeString(),
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: 'Harry AI is currently compiling code. Please check server logs or secret credentials.',
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // AI Code Action (Refactor, Fix, Unit Tests)
  const handleRunAiAction = async (action: 'explain' | 'fix' | 'refactor' | 'tests' | 'docs', code: string) => {
    setActiveSidebarTab('ai_assistant');
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/code-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          code,
          language: activeFile?.language || 'typescript',
        }),
      });
      const data = await res.json();
      const resultText = data.result || 'Action complete.';

      setChatMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: `**Harry AI ${action.toUpperCase()} Result for ${activeFile?.name}:**\n\n${resultText}`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (err) {
      alert('Harry AI action complete.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // AI Task Generation for Kanban Board
  const handleGenerateTasksWithAi = async (prompt: string) => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/generate-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          codeContext: activeFile?.content,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.tasks)) {
        data.tasks.forEach((t: any) => {
          handleAddTask({
            title: t.title,
            description: t.description,
            priority: t.priority,
            category: t.category,
            estimatedHours: t.estimatedHours || 4,
            tags: t.tags || ['AI-Generated'],
          });
        });
      }
    } catch (err) {
      handleAddTask({
        title: `Build feature: ${prompt}`,
        description: 'Auto-generated by Harry AI Project Assistant.',
        priority: 'high',
        category: 'feature',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  // Convert code TODO to Task
  const handleConvertCodeToTask = (code: string, fileName: string) => {
    handleAddTask({
      title: `Task derived from ${fileName}`,
      description: `Code excerpt:\n${code.slice(0, 150)}...`,
      priority: 'medium',
      category: 'refactor',
      codeRef: activeFile?.path,
    });
    alert(`Converted code excerpt from ${fileName} into a new Kanban task!`);
  };

  return (
    <div className={`h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden ${theme}`}>
      {/* 1. TOP HEADER BAR */}
      <HeaderBar
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        onOpenLivePreview={() => setShowLivePreview(true)}
        activeSidebarTab={activeSidebarTab}
        setActiveSidebarTab={setActiveSidebarTab}
        theme={theme}
        setTheme={setTheme}
        activeFile={activeFile?.name || null}
        onQuickRun={() => setShowLivePreview(true)}
      />

      {/* 2. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Activity Bar (Vertical Left Icons) */}
        <ActivityBar
          activeTab={activeSidebarTab}
          setActiveTab={setActiveSidebarTab}
          uncommittedChangesCount={2}
          openTasksCount={tasks.filter(t => t.status !== 'done').length}
        />

        {/* Sidebar View Panel */}
        <Sidebar
          activeTab={activeSidebarTab}
          files={files}
          activeFileId={activeFileId}
          onSelectFile={handleSelectFile}
          onCreateFile={handleCreateFile}
          onCreateFolder={handleCreateFolder}
          onDeleteNode={handleDeleteNode}
          tasks={tasks}
          onOpenKanban={() => setShowKanban(true)}
          onAddNewTask={handleAddTask}
          extensions={extensions}
          onToggleExtension={handleToggleExtension}
          chatMessages={chatMessages}
          onSendChatMessage={handleSendChatMessage}
          isAiLoading={isAiLoading}
          theme={theme}
          setTheme={setTheme}
          gitCommits={gitCommits}
          onCommitChanges={handleCommitChanges}
        />

        {/* Central Code Editor Area */}
        <CodeEditor
          openFiles={openFilesList}
          activeFileId={activeFileId}
          onSelectTab={setActiveFileId}
          onCloseTab={handleCloseTab}
          onContentChange={handleContentChange}
          onRunAiAction={handleRunAiAction}
          onConvertCodeToTask={handleConvertCodeToTask}
          onOpenLivePreview={() => setShowLivePreview(true)}
          isAiLoading={isAiLoading}
          onManualSave={handleManualSave}
        />
      </div>

      {/* 3. BOTTOM PANEL (TERMINAL / OUTPUT / PROBLEMS) */}
      <BottomPanel
        activeTab={bottomPanelTab}
        setActiveTab={setBottomPanelTab}
        isOpen={isBottomPanelOpen}
        onToggleOpen={() => setIsBottomPanelOpen(!isBottomPanelOpen)}
        terminalLines={terminalLines}
        onExecuteTerminalCommand={handleExecuteTerminalCommand}
        onClearTerminal={() => setTerminalLines([])}
        problems={problems}
        onSelectProblemFile={handleOpenFileByPath}
      />

      {/* 4. BOTTOM STATUS BAR */}
      <StatusBar
        activeFileLanguage={activeFile?.language || 'typescript'}
        gitBranch="main"
        uncommittedCount={2}
        openTasksCount={tasks.filter(t => t.status !== 'done').length}
        autoSaveStatus={autoSaveStatus}
        onToggleTerminal={() => setIsBottomPanelOpen(!isBottomPanelOpen)}
        onOpenKanban={() => setShowKanban(true)}
        onManualSave={handleManualSave}
      />


      {/* 5. MODALS & OVERLAYS */}
      {showKanban && (
        <ProjectManagementBoard
          tasks={tasks}
          sprints={sprints}
          automations={automations}
          onUpdateTaskStatus={handleUpdateTaskStatus}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
          onGenerateTasksWithAi={handleGenerateTasksWithAi}
          onOpenFileByPath={handleOpenFileByPath}
          onToggleAutomation={(id) => setAutomations(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a))}
          isAiGenerating={isAiLoading}
          onClose={() => setShowKanban(false)}
        />
      )}

      {showCommandPalette && (
        <CommandPaletteModal
          isOpen={showCommandPalette}
          onClose={() => setShowCommandPalette(false)}
          onSelectCommand={(cmdId) => {
            if (cmdId === 'open_preview') setShowLivePreview(true);
            else if (cmdId === 'open_kanban') setShowKanban(true);
            else if (cmdId === 'ai_refactor') handleRunAiAction('refactor', activeFile?.content || '');
            else if (cmdId === 'ai_fix_bugs') handleRunAiAction('fix', activeFile?.content || '');
            else if (cmdId === 'ai_generate_tests') handleRunAiAction('tests', activeFile?.content || '');
            else if (cmdId === 'toggle_terminal') setIsBottomPanelOpen(!isBottomPanelOpen);
            else if (cmdId === 'open_settings') setActiveSidebarTab('settings');
          }}
        />
      )}

      {showLivePreview && (
        <LivePreviewModal
          isOpen={showLivePreview}
          onClose={() => setShowLivePreview(false)}
          activeFileName={activeFile?.name || 'App.tsx'}
        />
      )}
    </div>
  );
}
