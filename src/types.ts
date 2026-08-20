export interface Lesson {
  id: number;
  title: string;
  difficulty: "新手" | "入門" | "基礎";
  estimatedTime: string;
  summary: string;
  concept: string; // Markdown formatted rich concept explanation
  exampleCode: string;
  exerciseTitle: string;
  exercisePrompt: string; // Markdown formatted exercise target
  solutionSnippet: string; // Target solution or keyword check
  initialCode: string;
  expectedKeywords: string[];
  expectedOutputPrefix?: string; // Optional output contains check
}

export interface SimulationResult {
  success: boolean;
  output: string;
  error?: string;
  variables: Record<string, string>;
}

export interface GradingResponse {
  passed: boolean;
  score: number;
  feedback: string;
  simulatedOutput: string;
  hint?: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "tutor";
  text: string;
  timestamp: string;
}
