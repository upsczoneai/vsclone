export type Language = "typescript" | "javascript" | "html" | "css" | "json" | "python" | "markdown";

export interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  path: string;
  content?: string;
  language?: Language;
  children?: FileNode[];
  isModified?: boolean;
}

export type SidebarTab = "explorer" | "search" | "git" | "debug" | "extensions" | "project_management" | "ai_assistant" | "settings";

export type BottomPanelTab = "terminal" | "output" | "problems" | "debug_console" | "automations";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "code_review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  category: "feature" | "bug" | "refactor" | "docs" | "test";
  assignee: string;
  estimatedHours: number;
  tags: string[];
  createdAt: string;
  codeRef?: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: "active" | "planning" | "completed";
}

export interface AutomationRule {
  id: string;
  trigger: string;
  action: string;
  enabled: boolean;
  count: number;
}

export interface Extension {
  id: string;
  name: string;
  publisher: string;
  description: string;
  version: string;
  downloads: string;
  rating: number;
  installed: boolean;
  icon: string;
  category: string;
}

export interface GitCommit {
  id: string;
  hash: string;
  message: string;
  author: string;
  date: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  codeSnippet?: string;
}

export interface TerminalLine {
  id: string;
  type: "input" | "output" | "error" | "system" | "success";
  text: string;
  timestamp: string;
}

export interface ProblemItem {
  id: string;
  file: string;
  line: number;
  column: number;
  severity: "error" | "warning" | "info";
  message: string;
  code: string;
}

export type ThemeMode = "vs-dark" | "vs-light" | "monokai" | "dracula" | "cyberpunk";

export type AutoSaveState = "saved" | "saving" | "unsaved";

export interface AutoSaveStatus {
  state: AutoSaveState;
  lastSavedAt: string | null;
  activeFileId: string | null;
  pendingChangesCount: number;
}

