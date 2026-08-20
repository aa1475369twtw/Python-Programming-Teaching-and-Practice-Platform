import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

// Safe path resolution for ES Module and CommonJS hybrid environments
const isESM = typeof import.meta !== "undefined" && !!import.meta.url;
const resolvedFilename = isESM ? fileURLToPath(import.meta.url) : "";
const resolvedDirname = isESM ? path.dirname(resolvedFilename) : process.cwd();

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment variables!");
    }
    return new GoogleGenAI({
      apiKey: apiKey || "dummy_key_for_build_or_setup",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  const ai = getGeminiClient();

  // API 1: AI Tutor Chat Endpoint
  app.post("/api/tutor", async (req, res) => {
    const { messages, lessonTitle, lessonConcept, currentCode } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "無效的對話記錄" });
    }

    try {
      const chatHistory = messages.map((msg: any) => ({
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));

      // Inject system instructions as the model config
      const systemInstruction = `你是一位專業且極具耐心的 Python 程式設計線上助教。
  你的使用者都是程式設計的初學者。請用親切、簡單明瞭、鼓勵性質並且生動的中文（台灣繁體）回答他們。
  當前課程單元名稱為：「${lessonTitle || "未指定"}」
  當前課程內容：
  ${lessonConcept || "無"}

  使用者目前在代碼編輯器中撰寫的程式碼為：
  \`\`\`python
  ${currentCode || "（空白）"}
  \`\`\`

  【規則指引】
  1. 請不要直接給出練習題的完整代碼解答！引導他們思考才是最佳的教學方式。
  2. 透過給予小提示（Hint）、檢查語法、解釋錯誤原因或提供相似的迷你範例，來幫助他們逐步找到正確寫法。
  3. 如果使用者問的是非 Python 程式相關的閒聊話題，請溫柔地將話題帶回 Python 的學習。`;

      const userPrompt = messages[messages.length - 1]?.text || "請提供引導與協助。";

      // Use gemini-3.5-flash as default model for general Q&A / tutorial chat
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: chatHistory.length > 0 ? chatHistory : userPrompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const reply = response.text || "助教正在思考中，請稍後再試。";
      res.json({ reply });
    } catch (error: any) {
      console.error("AI Tutor Error:", error);
      res.status(500).json({
        error: "AI 助教服務暫時無法連線。請確認 Settings 中的 Secrets 是否已配置有效的 GEMINI_API_KEY！",
        details: error?.message || ""
      });
    }
  });

  // API 2: AI Autograder Review Endpoint
  app.post("/api/grade", async (req, res) => {
    const { code, lessonTitle, exercisePrompt, expectedKeywords, simulationOutput, simulationSuccess, simulationError } = req.body;

    try {
      const prompt = `請評分並診斷以下初學者的 Python 程式碼練習。
  課程名稱：${lessonTitle}
  題目要求：
  ${exercisePrompt}

  期望包含的關鍵字群：${JSON.stringify(expectedKeywords)}

  使用者代碼：
  \`\`\`python
  ${code}
  \`\`\`

  本地模擬器執行成功：${simulationSuccess ? "是" : "否"}
  本地執行輸出：
  """
  ${simulationOutput || ""}
  """
  本地錯誤訊息：${simulationError || "無"}

  請以 JSON 格式回傳評分結果，Schema 如下：
  {
    "passed": boolean, // 是否完全符合題目要求並正確通關
    "score": number,  // 0 到 100 的分數評級
    "feedback": "詳細的一對一繁體中文評語與代碼優化建議（2-4句，多加鼓勵）",
    "hint": "若沒過關，不直接給答案但能引導修正的提示。若已過關，可以給一個進階的 Python 小常識或技巧。"
  }`;

      // Use structured response JSON format as guided by the gemini-api skill
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["passed", "score", "feedback"],
            properties: {
              passed: {
                type: Type.BOOLEAN,
                description: "Whether the users code perfectly satisfies the lesson requirement criteria.",
              },
              score: {
                type: Type.INTEGER,
                description: "An evaluation grade score from 0 to 100 based on compilation and logical output correctness.",
              },
              feedback: {
                type: Type.STRING,
                description: "Targeted detailed coaching comment in Traditional Chinese, guiding the beginner without giving raw answers.",
              },
              hint: {
                type: Type.STRING,
                description: "A smart supportive hint or tip to either repair issues or learn best practices.",
              },
            },
          },
        },
      });

      let result;
      try {
        result = JSON.parse(response.text?.trim() || "{}");
      } catch {
        // Fallback parser if JSON structure has quirks
        result = {
          passed: simulationSuccess && expectedKeywords.every((kw: string) => code.includes(kw)),
          score: simulationSuccess ? (expectedKeywords.every((kw: string) => code.includes(kw)) ? 100 : 70) : 30,
          feedback: "您的代碼已在本地模擬器中執行，AI 助教建議您檢查是否遵循了題目的所有要求，並適時修剪不需要的輸出語句哦！",
          hint: "可嘗試與課堂中的範例代碼比對，注意 Python 對大小寫極為敏感。"
        };
      }

      res.json(result);
    } catch (error: any) {
      console.error("AI Grader Error:", error);
      // Grade fallback locally so compiling issues do not break the UI
      const score = simulationSuccess ? (expectedKeywords.every((kw: string) => code.includes(kw)) ? 100 : 75) : 35;
      const passed = score === 100;
      res.json({
        passed,
        score,
        feedback: `【本地規則引擎評級】程式已完成執行！在本地模擬結果為：${simulationSuccess ? "執行成功！" : "語法錯誤！"} ${
          passed ? "恭喜您順利完成了此單元的語法檢驗。" : "請核對您是否完全滿足所有關鍵字的要求：" + expectedKeywords.join(", ")
        }`,
        hint: "AI 雲端評語端點呼叫超時或尚未配置 GEMINI_API_KEY。請檢查您的連線與 API Key 設定！"
      });
    }
  });

  // Serve frontend using Vite dev middleware in development, or static in production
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

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend server listing on port http://localhost:${PORT}...`);
  });
}

startServer();
