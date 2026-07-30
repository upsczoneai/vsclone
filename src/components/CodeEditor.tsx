import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Play, 
  Sparkles, 
  Bug, 
  Check, 
  Copy, 
  FileCode, 
  Code2, 
  RefreshCw, 
  Zap, 
  Kanban, 
  Layout, 
  Terminal, 
  Layers,
  Wand2,
  ListTodo
} from 'lucide-react';
import { FileNode, Language } from '../types';

interface CodeEditorProps {
  openFiles: FileNode[];
  activeFileId: string | null;
  onSelectTab: (fileId: string) => void;
  onCloseTab: (fileId: string) => void;
  onContentChange: (fileId: string, newContent: string) => void;
  onRunAiAction: (action: 'explain' | 'fix' | 'refactor' | 'tests' | 'docs', code: string) => void;
  onConvertCodeToTask: (code: string, fileName: string) => void;
  onOpenLivePreview: () => void;
  isAiLoading: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  openFiles,
  activeFileId,
  onSelectTab,
  onCloseTab,
  onContentChange,
  onRunAiAction,
  onConvertCodeToTask,
  onOpenLivePreview,
  isAiLoading,
}) => {
  const activeFile = openFiles.find(f => f.id === activeFileId) || null;
  const [copied, setCopied] = useState(false);
  const [inlineAiSuggestion, setInlineAiSuggestion] = useState<string | null>(null);
  const [splitView, setSplitView] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Line & Column calculation
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!activeFile) return;
    const value = e.target.value;
    onContentChange(activeFile.id, value);

    // Simulated inline AI suggestion when user types specific keywords
    if (value.endsWith('// ai') || value.endsWith('// todo')) {
      setInlineAiSuggestion('// Harry AI: const handleAsyncFetch = async () => { ... }');
    } else {
      setInlineAiSuggestion(null);
    }
  };

  const handleCursorMove = () => {
    if (!editorRef.current || !activeFile) return;
    const text = editorRef.current.value.substring(0, editorRef.current.selectionStart);
    const lines = text.split('\n');
    setCursorPos({
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    });
  };

  const acceptAiSuggestion = () => {
    if (!activeFile || !inlineAiSuggestion) return;
    const updated = (activeFile.content || '') + '\n' + inlineAiSuggestion.replace('// Harry AI: ', '');
    onContentChange(activeFile.id, updated);
    setInlineAiSuggestion(null);
  };

  const handleCopyCode = () => {
    if (!activeFile?.content) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!activeFile) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center text-slate-500 select-none p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-xl">
          <Code2 className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-300">Harry IDE & Project Studio</h2>
          <p className="text-xs text-slate-400 max-w-sm">Select a file from the Explorer sidebar or press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[10px] text-slate-300">⌘K</kbd> to launch the command palette.</p>
        </div>
        <div className="flex flex-wrap gap-2 justify-center pt-2">
          <button
            onClick={onOpenLivePreview}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-white" /> Open Live App Preview
          </button>
        </div>
      </div>
    );
  }

  const lines = (activeFile.content || '').split('\n');

  return (
    <div className="flex-1 flex flex-col bg-slate-950 h-full overflow-hidden select-none">
      {/* 1. TAB BAR */}
      <div className="flex items-center bg-slate-900 border-b border-slate-800 overflow-x-auto no-scrollbar text-xs">
        {openFiles.map(file => {
          const isActive = file.id === activeFileId;
          return (
            <div
              key={file.id}
              onClick={() => onSelectTab(file.id)}
              className={`flex items-center space-x-2 px-3 py-2 border-r border-slate-800 cursor-pointer min-w-[120px] max-w-[200px] group transition-colors ${
                isActive
                  ? 'bg-slate-950 text-indigo-300 font-medium border-t-2 border-t-indigo-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <FileCode className={`w-3.5 h-3.5 ${
                file.name.endsWith('.tsx') || file.name.endsWith('.ts') ? 'text-blue-400' :
                file.name.endsWith('.py') ? 'text-amber-400' : 'text-cyan-400'
              }`} />
              <span className="truncate flex-1 text-[11px]">{file.name}</span>
              {file.isModified && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(file.id);
                }}
                className="p-0.5 text-slate-500 hover:text-white rounded hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* 2. BREADCRUMBS & AI ACTIONS TOOLBAR */}
      <div className="h-8 bg-slate-900/60 border-b border-slate-800/80 px-3 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center space-x-1 font-mono text-[11px] text-slate-400 truncate">
          <span>harry-workspace</span>
          <span>/</span>
          <span className="text-slate-200 font-medium">{activeFile.path}</span>
        </div>

        {/* AI Toolbar Buttons */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onRunAiAction('refactor', activeFile.content || '')}
            disabled={isAiLoading}
            className="px-2 py-0.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Ask Harry AI to Refactor code"
          >
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span className="hidden sm:inline">Refactor</span>
          </button>

          <button
            onClick={() => onRunAiAction('fix', activeFile.content || '')}
            disabled={isAiLoading}
            className="px-2 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Identify bugs with Harry AI"
          >
            <Bug className="w-3 h-3 text-amber-400" />
            <span className="hidden sm:inline">Fix Bugs</span>
          </button>

          <button
            onClick={() => onRunAiAction('tests', activeFile.content || '')}
            disabled={isAiLoading}
            className="px-2 py-0.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Generate Unit Tests"
          >
            <Wand2 className="w-3 h-3 text-cyan-400" />
            <span className="hidden sm:inline">Tests</span>
          </button>

          <button
            onClick={() => onConvertCodeToTask(activeFile.content || '', activeFile.name)}
            className="px-2 py-0.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Convert code comments or TODOs to Kanban Task"
          >
            <Kanban className="w-3 h-3 text-purple-400" />
            <span className="hidden md:inline">To Task</span>
          </button>

          <button
            onClick={() => setSplitView(!splitView)}
            className={`p-1 rounded text-slate-400 hover:text-white transition-colors ${splitView ? 'bg-indigo-600/30 text-indigo-300' : ''}`}
            title="Toggle Split View / Live Output"
          >
            <Layout className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopyCode}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 3. EDITOR BODY (Optionally Split View) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Main Code Editor Panel */}
        <div className={`flex-1 flex font-mono text-xs overflow-hidden bg-slate-950 relative`}>
          {/* Line Numbers Gutter */}
          <div className="w-12 py-3 bg-slate-950 text-slate-600 border-r border-slate-900 select-none text-right pr-3 space-y-0.5 font-mono text-[11px] shrink-0">
            {lines.map((_, idx) => (
              <div
                key={idx}
                className={`h-5 leading-5 ${cursorPos.line === idx + 1 ? 'text-indigo-400 font-bold bg-indigo-500/10 -mr-3 pr-3 rounded-l' : ''}`}
              >
                {idx + 1}
              </div>
            ))}
          </div>

          {/* Textarea Code Input */}
          <div className="flex-1 relative overflow-auto p-0">
            <textarea
              ref={editorRef}
              value={activeFile.content || ''}
              onChange={handleTextareaChange}
              onKeyUp={handleCursorMove}
              onClick={handleCursorMove}
              onSelect={handleCursorMove}
              spellCheck={false}
              className="w-full h-full bg-transparent text-slate-100 font-mono text-[12px] p-3 leading-5 resize-none focus:outline-none whitespace-pre caret-indigo-400 selection:bg-indigo-500/30"
              style={{ tabSize: 2 }}
            />

            {/* Floating Inline AI Completion Banner */}
            {inlineAiSuggestion && (
              <div
                onClick={acceptAiSuggestion}
                className="absolute bottom-4 right-6 bg-indigo-950/90 border border-indigo-500/50 text-indigo-200 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 cursor-pointer shadow-lg animate-bounce"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>{inlineAiSuggestion}</span>
                <kbd className="px-1.5 py-0.5 bg-indigo-800/80 text-[10px] rounded text-white font-mono">Press Tab / Click to Accept</kbd>
              </div>
            )}
          </div>
        </div>

        {/* Optional Split Output / Preview Panel */}
        {splitView && (
          <div className="w-1/2 border-l border-slate-800 bg-slate-900 flex flex-col">
            <div className="px-3 py-1.5 bg-slate-950 border-b border-slate-800 text-slate-300 font-semibold text-xs flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Play className="w-3 h-3 text-emerald-400 fill-emerald-400" /> Live Render Preview
              </span>
              <button
                onClick={onOpenLivePreview}
                className="text-[10px] text-indigo-400 hover:underline"
              >
                Open full screen ↗
              </button>
            </div>
            <div className="flex-1 bg-slate-950 p-4 font-sans text-slate-100 overflow-auto">
              <div className="border border-slate-800 rounded-lg p-4 bg-slate-900/50 space-y-3">
                <div className="text-xs text-indigo-400 font-semibold uppercase tracking-wide">Dynamic Code Execution Output</div>
                <div className="text-sm font-bold text-white">{activeFile.name} Live Output</div>
                <p className="text-xs text-slate-400">Rendering live component state and CSS rules...</p>
                <div className="p-3 bg-slate-950 rounded border border-slate-800 text-xs font-mono text-emerald-400">
                  ✓ Compiled successfully in 12ms
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
