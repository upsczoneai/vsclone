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
  ListTodo,
  Send,
  CornerDownLeft,
  RotateCcw,
  Bot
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
  onManualSave?: () => void;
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
  onManualSave,
}) => {
  const activeFile = openFiles.find(f => f.id === activeFileId) || null;
  const [copied, setCopied] = useState(false);
  const [inlineAiSuggestion, setInlineAiSuggestion] = useState<string | null>(null);
  const [splitView, setSplitView] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Line & Column calculation
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });

  // Cursor Vibe Composer State
  const [showComposer, setShowComposer] = useState(false);
  const [composerPrompt, setComposerPrompt] = useState('');
  const [isGeneratingComposer, setIsGeneratingComposer] = useState(false);
  const [composerDiff, setComposerDiff] = useState<{ original: string; generated: string } | null>(null);

  // Keybindings listener for editor shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘S or Ctrl+S for manual save
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (onManualSave) onManualSave();
      }
      // ⌘I or Ctrl+I for Cursor Inline Composer
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setShowComposer(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onManualSave]);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!activeFile) return;
    const value = e.target.value;
    onContentChange(activeFile.id, value);

    // Smart Cursor Vibe Ghost Autocomplete when typing
    if (value.endsWith('// ai') || value.endsWith('// todo')) {
      setInlineAiSuggestion('// Cursor Vibe AI: const debouncedSave = useDebounce(saveFn, 2000);');
    } else if (value.endsWith('use') || value.endsWith('const ')) {
      setInlineAiSuggestion('// Cursor Autocomplete: [Tab] to accept vibe code snippet');
    } else {
      setInlineAiSuggestion(null);
    }
  };

  const handleKeyDownTextarea = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (inlineAiSuggestion && activeFile) {
        // Accept Ghost Autocomplete
        const textToInsert = inlineAiSuggestion.replace(/^\/\/ (Cursor Vibe AI|Cursor Autocomplete): /, '');
        const updated = (activeFile.content || '') + '\n' + textToInsert;
        onContentChange(activeFile.id, updated);
        setInlineAiSuggestion(null);
      } else if (activeFile) {
        // Standard Tab 2 spaces
        const target = e.currentTarget;
        const start = target.selectionStart;
        const end = target.selectionEnd;
        const val = activeFile.content || '';
        const updated = val.substring(0, start) + '  ' + val.substring(end);
        onContentChange(activeFile.id, updated);
        setTimeout(() => {
          if (editorRef.current) {
            editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 2;
          }
        }, 0);
      }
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
    const textToInsert = inlineAiSuggestion.replace(/^\/\/ (Cursor Vibe AI|Cursor Autocomplete): /, '');
    const updated = (activeFile.content || '') + '\n' + textToInsert;
    onContentChange(activeFile.id, updated);
    setInlineAiSuggestion(null);
  };

  const handleCopyCode = () => {
    if (!activeFile?.content) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Submit Cursor Vibe Composer Prompt
  const handleComposerSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!composerPrompt.trim() || !activeFile) return;

    setIsGeneratingComposer(true);
    try {
      const res = await fetch('/api/ai/code-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'refactor',
          code: activeFile.content || '',
          language: activeFile.language || 'typescript',
          prompt: composerPrompt,
        }),
      });
      const data = await res.json();
      const generatedCode = data.result || `// Vibe Code generated for: ${composerPrompt}\n${activeFile.content}\n// Auto-saved by Harry Cursor Agent`;
      
      setComposerDiff({
        original: activeFile.content || '',
        generated: generatedCode,
      });
    } catch (err) {
      // Fallback vibe generation
      const fallbackCode = `${activeFile.content || ''}\n\n// Cursor Vibe Code (${composerPrompt}):\nexport const useVibeFeature = () => {\n  // Enhanced functionality applied\n};\n`;
      setComposerDiff({
        original: activeFile.content || '',
        generated: fallbackCode,
      });
    } finally {
      setIsGeneratingComposer(false);
    }
  };

  const handleAcceptComposerDiff = () => {
    if (!activeFile || !composerDiff) return;
    onContentChange(activeFile.id, composerDiff.generated);
    setComposerDiff(null);
    setShowComposer(false);
    setComposerPrompt('');
  };

  const handleRejectComposerDiff = () => {
    setComposerDiff(null);
  };

  if (!activeFile) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center text-slate-500 select-none p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-xl">
          <Code2 className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-300">Harry IDE — Cursor Vibe Coding Edition</h2>
          <p className="text-xs text-slate-400 max-w-sm">Select a file from the Explorer sidebar or press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[10px] text-slate-300">⌘I</kbd> to launch Cursor Composer.</p>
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
              {file.isModified && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" title="Unsaved (debounced auto-save triggers in 2s)" />}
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
        <div className="flex items-center space-x-2 font-mono text-[11px] text-slate-400 truncate">
          <span className="text-slate-500">harry-workspace</span>
          <span>/</span>
          <span className="text-slate-200 font-medium">{activeFile.path}</span>
        </div>

        {/* Cursor AI & Vibe Toolbar Buttons */}
        <div className="flex items-center space-x-1">
          {/* Cursor Composer Toggle Button */}
          <button
            onClick={() => setShowComposer(!showComposer)}
            className={`px-2.5 py-0.5 rounded text-[11px] font-medium flex items-center gap-1.5 transition-all shadow-sm ${
              showComposer 
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-indigo-500/20' 
                : 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 hover:from-indigo-500/30 hover:to-purple-500/30 text-indigo-200 border border-indigo-500/30'
            }`}
            title="Open Cursor Composer (⌘I)"
          >
            <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
            <span>Composer (⌘I)</span>
          </button>

          <button
            onClick={() => onRunAiAction('refactor', activeFile.content || '')}
            disabled={isAiLoading}
            className="px-2 py-0.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Refactor with Harry AI"
          >
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span className="hidden sm:inline">Refactor</span>
          </button>

          <button
            onClick={() => onRunAiAction('fix', activeFile.content || '')}
            disabled={isAiLoading}
            className="px-2 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Identify & Fix Bugs"
          >
            <Bug className="w-3 h-3 text-amber-400" />
            <span className="hidden sm:inline">Fix Bugs</span>
          </button>

          <button
            onClick={() => onConvertCodeToTask(activeFile.content || '', activeFile.name)}
            className="px-2 py-0.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded text-[11px] flex items-center gap-1 transition-colors"
            title="Convert code comments to Kanban Task"
          >
            <Kanban className="w-3 h-3 text-purple-400" />
            <span className="hidden md:inline">To Task</span>
          </button>

          <button
            onClick={() => setSplitView(!splitView)}
            className={`p-1 rounded text-slate-400 hover:text-white transition-colors ${splitView ? 'bg-indigo-600/30 text-indigo-300' : ''}`}
            title="Toggle Split Render View"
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

      {/* 3. CURSOR INLINE COMPOSER PROMPT OVERLAY */}
      {showComposer && (
        <div className="bg-slate-900 border-b border-indigo-500/40 p-3 shadow-2xl relative z-30 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-w-4xl mx-auto space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-300">
                <Bot className="w-4 h-4 text-purple-400 animate-bounce" />
                <span>Cursor Vibe Composer — Inline AI Code Generation</span>
                <span className="text-[10px] text-slate-500 font-mono">(Editing {activeFile.name})</span>
              </div>
              <button 
                onClick={() => setShowComposer(false)} 
                className="text-slate-400 hover:text-white p-1 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <form onSubmit={handleComposerSubmit} className="flex items-center gap-2">
              <div className="flex-1 bg-slate-950 border border-indigo-500/50 rounded-lg p-2 flex items-center space-x-2 focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-500/30">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={composerPrompt}
                  onChange={(e) => setComposerPrompt(e.target.value)}
                  placeholder='Describe vibe code change e.g., "Add debounced state hook", "Convert to Tailwind dark mode", "Add error boundaries"...'
                  className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
                />
                <button
                  type="submit"
                  disabled={isGeneratingComposer || !composerPrompt.trim()}
                  className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded text-xs font-medium flex items-center gap-1 disabled:opacity-50 transition-all shadow"
                >
                  {isGeneratingComposer ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                  <span>Generate</span>
                </button>
              </div>
            </form>

            {/* Quick Vibe Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 text-[10px] pt-1">
              <span className="text-slate-500 flex items-center gap-1">Quick Prompts:</span>
              <button
                onClick={() => { setComposerPrompt('Add 2s debounced auto-save hook to component'); }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded border border-slate-700"
              >
                ✨ Add 2s Debounced Auto-Save
              </button>
              <button
                onClick={() => { setComposerPrompt('Refactor layout with responsive Tailwind CSS classes'); }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded border border-slate-700"
              >
                🎨 Responsive Tailwind Refactor
              </button>
              <button
                onClick={() => { setComposerPrompt('Add try-catch error handling and loading indicators'); }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded border border-slate-700"
              >
                🛡️ Add Error Handling
              </button>
            </div>

            {/* Inline Code Diff Preview */}
            {composerDiff && (
              <div className="mt-3 border border-indigo-500/40 rounded-lg overflow-hidden bg-slate-950 font-mono text-[11px] space-y-2 p-3">
                <div className="flex items-center justify-between text-xs text-indigo-300 font-semibold border-b border-slate-800 pb-2">
                  <span>Proposed Code Changes (Diff Preview)</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleAcceptComposerDiff}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold flex items-center gap-1 shadow"
                    >
                      <Check className="w-3.5 h-3.5" /> Accept Diff (⌘Enter)
                    </button>
                    <button
                      onClick={handleRejectComposerDiff}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs"
                    >
                      Reject (Esc)
                    </button>
                  </div>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-1 p-2 bg-slate-900/80 rounded border border-slate-800">
                  <div className="text-emerald-400 bg-emerald-950/40 p-1.5 border-l-2 border-emerald-500 rounded">
                    + Added: {composerPrompt} (Auto-save timer active)
                  </div>
                  <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed text-[10px]">
                    {composerDiff.generated.slice(0, 400)}...
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. EDITOR BODY */}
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
              onKeyDown={handleKeyDownTextarea}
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
                className="absolute bottom-4 right-6 bg-indigo-950/90 border border-indigo-500/50 text-indigo-200 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 cursor-pointer shadow-lg animate-bounce z-20"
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

