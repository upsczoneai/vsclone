import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Initialize Gemini AI Client (Server-side)
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is missing.");
    }
    return new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FALLBACK",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", name: "Harry IDE & PM Studio", timestamp: new Date().toISOString() });
  });

  // AI Chat Assistant endpoint
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages, activeFile, fileContent, projectSummary } = req.body;
      const ai = getAiClient();

      let systemInstruction = `You are "Harry AI", an expert VS Code-like coding assistant and project manager integrated directly into Harry IDE.
You help developers write clean, bug-free, efficient code, refactor codebases, create project tasks, and solve bugs.
Be direct, helpful, concise, and provide code snippets formatted in clear markdown blocks with language tags when appropriate.`;

      if (activeFile) {
        systemInstruction += `\nCurrently open file: "${activeFile}".`;
      }
      if (fileContent) {
        systemInstruction += `\nFile Content:\n\`\`\`\n${fileContent.slice(0, 4000)}\n\`\`\``;
      }
      if (projectSummary) {
        systemInstruction += `\nProject Overview: ${projectSummary}`;
      }

      const promptHistory = messages.map((m: any) => `${m.role === "user" ? "Developer" : "Harry AI"}: ${m.content}`).join("\n\n");

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: promptHistory,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text || "No response generated." });
    } catch (error: any) {
      console.error("Error in /api/ai/chat:", error);
      res.status(500).json({
        error: error.message || "Failed to communicate with Harry AI",
        fallback: "Harry AI is currently compiling responses. Please verify your GEMINI_API_KEY configuration in Settings secrets.",
      });
    }
  });

  // AI Code Action Endpoint (Explain, Fix, Refactor, Generate Unit Tests, Add Docs)
  app.post("/api/ai/code-action", async (req, res) => {
    try {
      const { action, code, language, instruction } = req.body;
      const ai = getAiClient();

      let systemInstruction = `You are Harry AI Code Assistant inside Harry IDE. Perform code transformations cleanly and accurately.`;
      let userPrompt = "";

      switch (action) {
        case "explain":
          userPrompt = `Explain the following ${language || "code"} clearly in bullet points:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
          break;
        case "fix":
          userPrompt = `Identify any syntax errors, security flaws, performance issues, or bugs in the following ${language || "code"}, and return the corrected code along with a brief explanation of fixes made:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
          break;
        case "refactor":
          userPrompt = `Refactor the following ${language || "code"} to improve readability, efficiency, type safety, and maintainability. Provide the refactored code block:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
          break;
        case "tests":
          userPrompt = `Generate comprehensive unit test cases for the following ${language || "code"}:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
          break;
        case "docs":
          userPrompt = `Add thorough inline comments, JSDoc/docstrings, and type definitions to the following ${language || "code"}:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
          break;
        case "custom":
          userPrompt = `${instruction || "Improve this code"}:\n\`\`\`${language || ""}\n${code}\n\`\`\``;
          break;
        default:
          userPrompt = `Review this code:\n\`\`\`\n${code}\n\`\`\``;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userPrompt,
        config: { systemInstruction },
      });

      res.json({ result: response.text || "Done." });
    } catch (error: any) {
      console.error("Error in /api/ai/code-action:", error);
      res.status(500).json({ error: error.message || "Code action failed." });
    }
  });

  // AI Project Task Generator Endpoint
  app.post("/api/ai/generate-tasks", async (req, res) => {
    try {
      const { prompt, codeContext } = req.body;
      const ai = getAiClient();

      const systemInstruction = `You are Harry AI Project Manager. Analyze developer prompts or code files and output a JSON array of actionable project tasks for a Kanban board.
Return JSON ONLY matching the following schema:
[
  {
    "title": "Short descriptive title",
    "description": "Detailed explanation of task",
    "status": "todo",
    "priority": "high" | "medium" | "low",
    "category": "feature" | "bug" | "refactor" | "docs" | "test",
    "estimatedHours": number,
    "tags": ["tag1", "tag2"]
  }
]`;

      const userMessage = `Generate 3 to 5 actionable development tasks based on this objective: "${prompt}". ${codeContext ? `Code context:\n${codeContext.slice(0, 2000)}` : ""}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userMessage,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
        },
      });

      let tasks = [];
      try {
        tasks = JSON.parse(response.text || "[]");
      } catch {
        tasks = [
          {
            title: "Implement requested feature",
            description: prompt,
            status: "todo",
            priority: "medium",
            category: "feature",
            estimatedHours: 4,
            tags: ["AI-Generated"],
          },
        ];
      }

      res.json({ tasks });
    } catch (error: any) {
      console.error("Error in /api/ai/generate-tasks:", error);
      res.status(500).json({ error: error.message || "Failed to generate tasks" });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Harry IDE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Harry IDE server:", err);
});
