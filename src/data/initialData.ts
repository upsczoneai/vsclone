import { FileNode, Task, Sprint, AutomationRule, Extension, GitCommit, ProblemItem } from "../types";

export const initialFileTree: FileNode[] = [
  {
    id: "folder-src",
    name: "src",
    type: "folder",
    path: "/src",
    children: [
      {
        id: "file-app-tsx",
        name: "App.tsx",
        type: "file",
        path: "/src/App.tsx",
        language: "typescript",
        content: `import React, { useState } from 'react';
import { Sparkles, Code2, Rocket, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [counter, setCounter] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'features'>('overview');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <header className="max-w-4xl mx-auto border-b border-slate-800 pb-6 mb-8 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg border border-indigo-500/30">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Harry Developer Studio</h1>
            <p className="text-xs text-slate-400">Streamlined IDE & AI Workflows</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3 h-3 mr-1" /> AI Engine Active
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
            <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Counter Component
            </h2>
            <p className="text-sm text-slate-400 mb-4">Interactive state test built in React 19.</p>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setCounter(c => c - 1)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Decrement
              </button>
              <span className="text-2xl font-bold text-indigo-400 min-w-[2rem] text-center">{counter}</span>
              <button 
                onClick={() => setCounter(c => c + 1)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
              >
                Increment
              </button>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
            <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
              <Rocket className="w-5 h-5 text-cyan-400" /> Harry AI Automation
            </h2>
            <p className="text-sm text-slate-400 mb-4">Ask Harry AI to optimize, refactor, or test this code.</p>
            <button className="w-full py-2 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" /> Ask Harry AI to Refactor
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}`,
      },
      {
        id: "file-utils-ts",
        name: "math.ts",
        type: "file",
        path: "/src/math.ts",
        language: "typescript",
        content: `/**
 * Core mathematical utilities for Harry Studio
 */

export function calculateVelocity(completedPoints: number, totalSprints: number): number {
  if (totalSprints <= 0) return 0;
  return Math.round((completedPoints / totalSprints) * 10) / 10;
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

// TODO: Add matrix transformation helpers for 3D visualizer
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
`,
      },
      {
        id: "file-index-css",
        name: "index.css",
        type: "file",
        path: "/src/index.css",
        language: "css",
        content: `@import "tailwindcss";

@layer base {
  body {
    @apply bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200;
  }
}

/* Custom Scrollbars */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.6);
}
::-webkit-scrollbar-thumb {
  background: rgba(51, 65, 85, 0.8);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(71, 85, 105, 1);
}
`,
      },
    ],
  },
  {
    id: "folder-server",
    name: "server",
    type: "folder",
    path: "/server",
    children: [
      {
        id: "file-api-py",
        name: "api.py",
        type: "file",
        path: "/server/api.py",
        language: "python",
        content: `# Python Microservice for Harry AI Analytics
import json
import time

def process_analytics_event(event_type: str, data: dict) -> dict:
    timestamp = int(time.time())
    return {
        "status": "success",
        "event": event_type,
        "processed_at": timestamp,
        "payload": data
    }

if __name__ == "__main__":
    sample_event = process_analytics_event("code_commit", {"author": "satendra", "files": 3})
    print("Analytics Output:", json.dumps(sample_event, indent=2))
`,
      },
    ],
  },
  {
    id: "file-package-json",
    name: "package.json",
    type: "file",
    path: "/package.json",
    language: "json",
    content: `{
  "name": "harry-studio-workspace",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^19.0.0",
    "lucide-react": "^0.546.0"
  }
}`,
  },
  {
    id: "file-readme-md",
    name: "README.md",
    type: "file",
    path: "/README.md",
    language: "markdown",
    content: `# Harry Developer Studio

Welcome to **Harry** - The Next-Generation Web IDE & Project Management Studio!

## Key Capabilities

1. **VS Code Compatible Workflow**: Complete with Sidebar, Multi-tab Editor, File Tree, Search, Source Control, and Integrated Terminal.
2. **Harry AI Coding Assistant**:
   - Code auto-completion & inline refactoring
   - Smart bug fix & instant unit test generation
   - Chat assistant powered by server-side Gemini 3.6 Flash
3. **Built-in Project Management**:
   - Kanban Task Board with drag-and-drop
   - Automatic code TODOs to Kanban conversion
   - Sprint tracking & velocity metrics
4. **Developer Workflow Streamlining**:
   - One-click automation rules ("Format on save", "Auto-test on commit")
   - Instant live preview
`,
  },
  {
    id: "file-index-html",
    name: "index.html",
    type: "file",
    path: "/index.html",
    language: "html",
    content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Harry Studio Web App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  },
];

export const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Refactor App.tsx for state optimization",
    description: "Use React memo and custom hooks to decouple state logic in App.tsx.",
    status: "in_progress",
    priority: "high",
    category: "refactor",
    assignee: "Harry AI / Satendra",
    estimatedHours: 3,
    tags: ["React19", "Performance"],
    createdAt: "2026-07-29",
    codeRef: "/src/App.tsx",
  },
  {
    id: "task-2",
    title: "Implement 3D visualizer helper in math.ts",
    description: "Fulfill TODO in math.ts for matrix transformations and bounding box calculations.",
    status: "todo",
    priority: "medium",
    category: "feature",
    assignee: "Harry AI",
    estimatedHours: 5,
    tags: ["Math", "TODO"],
    createdAt: "2026-07-30",
    codeRef: "/src/math.ts",
  },
  {
    id: "task-3",
    title: "Add Python microservice endpoint tests",
    description: "Write unit tests for server/api.py event processing.",
    status: "code_review",
    priority: "medium",
    category: "test",
    assignee: "DevTeam",
    estimatedHours: 2,
    tags: ["Python", "Backend"],
    createdAt: "2026-07-28",
    codeRef: "/server/api.py",
  },
  {
    id: "task-4",
    title: "Configure Tailwind CSS 4 setup",
    description: "Integrated @tailwindcss/vite plugin and custom scrollbar theme.",
    status: "done",
    priority: "urgent",
    category: "feature",
    assignee: "Satendra",
    estimatedHours: 1,
    tags: ["CSS", "Setup"],
    createdAt: "2026-07-27",
  },
];

export const initialSprints: Sprint[] = [
  {
    id: "sprint-1",
    name: "Sprint 14: AI Core & Project Management Integrations",
    goal: "Unify IDE workspace with automated Kanban task generation and Gemini code intelligence.",
    startDate: "2026-07-25",
    endDate: "2026-08-08",
    status: "active",
  },
];

export const initialAutomations: AutomationRule[] = [
  {
    id: "rule-1",
    trigger: "On Git Commit",
    action: "Automatically run test suite & linters",
    enabled: true,
    count: 14,
  },
  {
    id: "rule-2",
    trigger: "On Terminal Error",
    action: "Pass error logs to Harry AI & offer 1-click bug fix task",
    enabled: true,
    count: 8,
  },
  {
    id: "rule-3",
    trigger: "On Save File",
    action: "Format document with Prettier engine",
    enabled: true,
    count: 42,
  },
  {
    id: "rule-4",
    trigger: "On TODO added in code",
    action: "Auto-generate Kanban task card",
    enabled: true,
    count: 3,
  },
];

export const initialExtensions: Extension[] = [
  {
    id: "ext-harry-ai",
    name: "Harry Copilot Pro",
    publisher: "Harry Studio",
    description: "AI-powered inline code completions, chat assistant, and automated PR generation.",
    version: "2.4.0",
    downloads: "1.2M",
    rating: 4.9,
    installed: true,
    icon: "Sparkles",
    category: "AI",
  },
  {
    id: "ext-prettier",
    name: "Prettier - Code Formatter",
    publisher: "Prettier",
    description: "Code formatter using opinionated formatting rules.",
    version: "10.1.0",
    downloads: "42.8M",
    rating: 4.8,
    installed: true,
    icon: "FileCode",
    category: "Formatters",
  },
  {
    id: "ext-gitlens",
    name: "GitLens — Git supercharged",
    publisher: "GitKraken",
    description: "Supercharge Git within Harry. Visualize code authorship at a glance.",
    version: "14.2.1",
    downloads: "28.5M",
    rating: 4.9,
    installed: true,
    icon: "GitBranch",
    category: "SCM",
  },
  {
    id: "ext-python",
    name: "Python Intelligence",
    publisher: "Microsoft",
    description: "Rich support for the Python language with IntelliSense, linting, debugging.",
    version: "2026.4.0",
    downloads: "95.1M",
    rating: 4.7,
    installed: true,
    icon: "Terminal",
    category: "Languages",
  },
  {
    id: "ext-tailwind",
    name: "Tailwind CSS IntelliSense",
    publisher: "Tailwind Labs",
    description: "Intelligent Tailwind CSS tooling for Harry Studio.",
    version: "0.10.5",
    downloads: "18.3M",
    rating: 4.9,
    installed: true,
    icon: "Palette",
    category: "Linters",
  },
];

export const initialGitCommits: GitCommit[] = [
  {
    id: "commit-1",
    hash: "a7b3c9d",
    message: "feat: Add Harry AI chat assistant & Express server backend",
    author: "Satendra <satendraitihasvala@gmail.com>",
    date: "10 minutes ago",
  },
  {
    id: "commit-2",
    hash: "f8e210a",
    message: "feat: Integrate built-in Kanban project management tools",
    author: "Satendra <satendraitihasvala@gmail.com>",
    date: "1 hour ago",
  },
  {
    id: "commit-3",
    hash: "c4d5e6f",
    message: "chore: Initial workspace initialization",
    author: "Harry Studio <bot@harry.dev>",
    date: "Yesterday",
  },
];

export const initialProblems: ProblemItem[] = [
  {
    id: "prob-1",
    file: "/src/math.ts",
    line: 17,
    column: 3,
    severity: "info",
    message: "TODO comment found: Add matrix transformation helpers for 3D visualizer",
    code: "TS2304",
  },
  {
    id: "prob-2",
    file: "/src/App.tsx",
    line: 8,
    column: 10,
    severity: "warning",
    message: "activeTab is declared but its value is never read.",
    code: "TS6133",
  },
];
