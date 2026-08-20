import React, { useState, useEffect, useRef } from "react";
import { 
  BookOpen, 
  Code, 
  Sparkles, 
  Play, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Trophy, 
  Terminal, 
  HelpCircle, 
  Send, 
  ChevronRight, 
  AlertCircle,
  Lightbulb,
  Award,
  BookmarkCheck,
  Code2
} from "lucide-react";
import { lessons } from "./data/lessons";
import { runPythonSimulator } from "./utils/python_simulator";
import { ChatMessage, Lesson, SimulationResult, GradingResponse } from "./types";

export default function App() {
  // State
  const [currentLessonIndex, setCurrentLessonIndex] = useState<number>(0);
  const currentLesson = lessons[currentLessonIndex];

  const [code, setCode] = useState<string>(currentLesson.initialCode);
  const [passedLessons, setPassedLessons] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem("python_lessons_passed");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Simulator & Grader state
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [gradingResult, setGradingResult] = useState<GradingResponse | null>(null);
  const [isGrading, setIsGrading] = useState<boolean>(false);

  // Chat/Tutor State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: "welcome",
        sender: "tutor",
        text: `哈囉！我是你的 Python 線上助教 ✨。在這裡，我能幫助你解答程式困惑，如果你在練習題卡關了，隨時可以點擊下方的「向助教求助」或者直接傳送訊息問我！`,
        timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
      }
    ];
  });
  const [chatInput, setChatInput] = useState<string>("");
  const [isTypingTutor, setIsTypingTutor] = useState<boolean>(false);

  // Refs
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Sync editor value when lesson changes
  useEffect(() => {
    setCode(currentLesson.initialCode);
    setSimulationResult(null);
    setGradingResult(null);
    
    // Add context introduction when switching lessons
    const systemHello: ChatMessage = {
      id: `lesson-switch-${currentLesson.id}-${Date.now()}`,
      sender: "tutor",
      text: `我們進入了【${currentLesson.title}】！這單元的練習要求是：\n👉 ${currentLesson.exercisePrompt}\n\n你可以參考左側教學，編寫代碼後點擊「執行程式」來觀看結果唷！`,
      timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
    };
    setChatMessages(prev => [...prev, systemHello]);
  }, [currentLessonIndex]);

  // Save passed lesson state
  const markLessonPassed = (lessonId: number) => {
    const updated = { ...passedLessons, [lessonId]: true };
    setPassedLessons(updated);
    try {
      localStorage.setItem("python_lessons_passed", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const resetLessonCode = () => {
    if (window.confirm("確定要把這個單元的程式碼重設成初始狀態嗎？")) {
      setCode(currentLesson.initialCode);
      setSimulationResult(null);
      setGradingResult(null);
    }
  };

  // Scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTypingTutor]);

  // Handle Tab key in text editor (crucial for python indentation!)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      // Insert 4 spaces
      const newCode = code.substring(0, start) + "    " + code.substring(end);
      setCode(newCode);

      // Reset selection coordinates
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4;
      }, 0);
    }

    // Ctrl + Enter shortcut to run code
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      simulateCode();
    }
  };

  // 1. Run simulator locally
  const simulateCode = () => {
    const result = runPythonSimulator(code);
    setSimulationResult(result);
    return result;
  };

  // 2. Automated AI Grader Evaluation API
  const submitVerification = async () => {
    // Force simulation first to verify correctness locally
    const simRes = simulateCode();

    setIsGrading(true);
    setGradingResult(null);

    try {
      const response = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code,
          lessonTitle: currentLesson.title,
          exercisePrompt: currentLesson.exercisePrompt,
          expectedKeywords: currentLesson.expectedKeywords,
          simulationOutput: simRes.output,
          simulationSuccess: simRes.success,
          simulationError: simRes.error || ""
        }),
      });

      if (!response.ok) {
        throw new Error("校正評估失敗");
      }

      const gradeData: GradingResponse = await response.json();
      setGradingResult(gradeData);

      // If correct, record pass progress
      if (gradeData.passed) {
        markLessonPassed(currentLesson.id);
        
        // Let tutor congratulate
        setTimeout(() => {
          setChatMessages(prev => [
            ...prev,
            {
              id: `congrats-${currentLesson.id}-${Date.now()}`,
              sender: "tutor",
              text: `🎉 太棒了！你成功通過了【${currentLesson.title}】的練習評分！\nAI 助教給你的評語是：\n"${gradeData.feedback}"\n\n你可以點擊上方的課程地圖，繼續挑戰下一個單元囉！`,
              timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
            }
          ]);
        }, 600);
      }
    } catch (err: any) {
      console.error(err);
      // Fallback grade logic if API unavailable
      const passedLocal = simRes.success && currentLesson.expectedKeywords.every(kw => code.includes(kw));
      const mockResult: GradingResponse = {
        passed: passedLocal,
        score: passedLocal ? 100 : 60,
        feedback: passedLocal 
          ? "做得好！您的程式碼結構完全符合預期，關鍵字比對皆成功，已成功於本地模擬器通過！" 
          : "程式碼未完全滿足本課的關鍵字與輸出要求。請看底下助教的小提示。",
        simulatedOutput: simRes.output,
        hint: passedLocal 
          ? "恭喜通關！您可以往下一課前進。" 
          : `提示：請檢查這幾個關鍵字是否存在代碼中：${currentLesson.expectedKeywords.join(", ")}，並確定輸出完全依照範例。`
      };
      setGradingResult(mockResult);
      if (passedLocal) {
        markLessonPassed(currentLesson.id);
      }
    } finally {
      setIsGrading(false);
    }
  };

  // 3. Sent user message to AI tutor Chatbot
  const handleSendChat = async (textToSend?: string) => {
    const messageText = textToSend || chatInput;
    if (!messageText.trim()) return;

    if (!textToSend) {
      setChatInput("");
    }

    // append user message
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setIsTypingTutor(true);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg].slice(-8), // Keep context simple & token-friendly
          lessonTitle: currentLesson.title,
          lessonConcept: currentLesson.concept,
          currentCode: code
        })
      });

      if (!response.ok) {
        throw new Error("Tutor fetch failed");
      }

      const data = await response.json();
      
      setIsTypingTutor(false);
      setChatMessages(prev => [
        ...prev,
        {
          id: `tutor-${Date.now()}`,
          sender: "tutor",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } catch (err) {
      console.error(err);
      setIsTypingTutor(false);
      
      // Local rule base tutoring answers based on current lessons keyword matching
      let helpHint = "助教目前網路似乎有點塞車，但別擔心！讓我們一起看題目：\n";
      if (!code.includes("print")) {
        helpHint += "💡 提示：在 Python 中，輸出字串需要使用 print(\"字串內容\") 函數，請確認是否打好 print 字句喔！";
      } else {
        helpHint += `💡 提示：本單元為「${currentLesson.title}」，請比對程式碼是否正確宣告了所需變數，排版縮排是否確實。可以點擊下方的「重設程式碼」回退到初始範本後重試一遍喔！`;
      }

      setChatMessages(prev => [
        ...prev,
        {
          id: `tutor-err-${Date.now()}`,
          sender: "tutor",
          text: helpHint,
          timestamp: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    }
  };

  // Tutor help triggers handy pre-defined messages
  const askTutorForHelp = () => {
    const helpPrompt = `親愛的助教，我在「${currentLesson.title}」這一課的練習中卡住了。這是我目前寫的代碼，請幫我分析哪裡有寫錯、或需要修改的方向，謝謝！`;
    handleSendChat(helpPrompt);
  };

  // Custom inline concept styling markdown parser helper
  function renderConceptMarkdown(text: string) {
    return text.split("\n\n").map((paragraph, index) => {
      const trimmed = paragraph.trim();
      if (!trimmed) return null;

      // Headers (e.g. ### 🎯 學習目標)
      if (trimmed.startsWith("###")) {
        return (
          <h3 key={index} className="text-base font-bold text-slate-800 mt-5 first:mt-1 mb-2 border-b pb-1.5 flex items-center gap-2 border-indigo-100">
            {trimmed.replace("###", "").trim()}
          </h3>
        );
      }
      
      // Inline Example python code
      if (trimmed.startsWith("```python") && trimmed.includes("```")) {
        const codeLines = trimmed.replace("```python", "").replace("```", "").trim();
        return (
          <div key={index} className="relative my-3 rounded-xl overflow-hidden border border-indigo-100 bg-slate-900 shadow-sm leading-6">
            <div className="flex items-center justify-between px-3 py-1 bg-slate-800 text-[10px] text-slate-400 font-mono">
              <span>Python 範例邏輯</span>
              <span className="text-indigo-400 font-semibold">example.py</span>
            </div>
            <pre className="p-3 text-slate-200 font-mono text-xs overflow-x-auto">
              <code>{codeLines}</code>
            </pre>
          </div>
        );
      }

      // Unordered List
      if (trimmed.startsWith("*") || trimmed.startsWith("-")) {
        const listItems = trimmed.split("\n").map(li => li.replace(/^[\*\-]\s+/, "").trim());
        return (
          <ul key={index} className="list-disc list-inside space-y-1 my-2 text-slate-600 pl-2 text-sm leading-relaxed">
            {listItems.map((item, i) => (
              <li key={i}>{parseInlineMarkdown(item)}</li>
            ))}
          </ul>
        );
      }

      // Ordered List
      if (trimmed.match(/^\d+\./)) {
        const listItems = trimmed.split("\n").map(li => li.replace(/^\d+\.\s+/, "").trim());
        return (
          <ol key={index} className="list-decimal list-inside space-y-1 my-2 text-slate-600 pl-2 text-sm leading-relaxed">
            {listItems.map((item, i) => (
              <li key={i}>{parseInlineMarkdown(item)}</li>
            ))}
          </ol>
        );
      }

      // Simple Table layout
      if (trimmed.includes("|") && trimmed.split("\n").length > 2) {
        const lines = trimmed.split("\n");
        const headers = lines[0].split("|").map(h => h.trim()).filter(Boolean);
        const rows = lines.slice(2).map(line => line.split("|").map(r => r.trim()).filter(Boolean));
        return (
          <div key={index} className="overflow-x-auto my-3 border border-slate-200 rounded-xl shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-indigo-50/50 text-slate-700 font-bold">
                <tr>
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-slate-600 font-mono">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-indigo-50/20">
                    {row.map((val, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 whitespace-nowrap">{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      // Standalone Paragraph
      return (
        <p key={index} className="text-sm text-slate-600 leading-relaxed mb-3">
          {parseInlineMarkdown(trimmed)}
        </p>
      );
    });
  }

  function parseInlineMarkdown(text: string) {
    const parts: React.ReactNode[] = [];
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    const tokens = text.split(regex);

    return tokens.map((token, idx) => {
      if (token.startsWith("**") && token.endsWith("**")) {
        return <strong key={idx} className="font-bold text-slate-900">{token.slice(2, -2)}</strong>;
      }
      if (token.startsWith("`") && token.endsWith("`")) {
        return (
          <code key={idx} className="bg-slate-100 text-pink-600 px-1 py-0.5 rounded font-mono text-xs font-semibold border border-slate-200/60 mx-0.5">
            {token.slice(1, -1)}
          </code>
        );
      }
      return token;
    });
  }

  // Calculate overall program stats
  const totalLessons = lessons.length;
  const completedCount = Object.keys(passedLessons).length;
  const progressPercent = Math.min(100, Math.round((completedCount / totalLessons) * 100));

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 md:p-6 flex flex-col font-sans text-slate-900 overflow-x-hidden">
      
      {/* HEADER BENTO CONTAINER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm transition-all">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-md shadow-indigo-200 animate-pulse">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold leading-tight tracking-tight text-slate-800 flex items-center gap-2">
              Python 學霸學院 
              <span className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-0.5 rounded-full border border-indigo-100">
                Bento 靜態交互版
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-medium">專為初學者打造的極致美學互動式 Python 程式練習空間</p>
          </div>
        </div>

        {/* Global Progress Indicators */}
        <div className="flex flex-wrap items-center gap-6 w-full md:w-auto">
          <div className="flex flex-col items-start min-w-[150px] flex-1 md:flex-initial">
            <div className="flex justify-between w-full text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
              <span>整體課程學習進度</span>
              <span className="text-indigo-600">{progressPercent}%</span>
            </div>
            <div className="w-full md:w-48 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
          <div className="bg-slate-50 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200/60 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>目前進度 Level: {completedCount}/{totalLessons} 單元</span>
          </div>
        </div>
      </header>

      {/* CORE BENTO GRID */}
      <main className="flex-1 grid grid-cols-12 gap-5">
        
        {/* ROW COLUMN 1: Roadmaps timeline + Concepts document instructions */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-5">
          
          {/* Card A: Bento Timeline Roadmap */}
          <section id="bento-roadmap" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4 text-indigo-500" />
                Python 漸進式學習路線
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">
                6 個核心大關卡
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {lessons.map((lesson, idx) => {
                const isActive = idx === currentLessonIndex;
                const isPassed = !!passedLessons[lesson.id];
                
                return (
                  <button
                    key={lesson.id}
                    onClick={() => setCurrentLessonIndex(idx)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isActive 
                        ? "bg-indigo-600 border-indigo-700 text-white shadow-md shadow-indigo-100" 
                        : isPassed
                          ? "bg-green-50/70 border-green-200/80 hover:bg-green-100/40 text-slate-800"
                          : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        isActive 
                          ? "bg-indigo-500 text-white" 
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        第 {lesson.id} 課
                      </span>
                      {isPassed && (
                        <CheckCircle className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-green-600"}`} />
                      )}
                    </div>
                    <h4 className="text-xs font-black truncate">{lesson.title.split("：")[1]}</h4>
                    <p className={`text-[10px] mt-1 ${isActive ? "text-indigo-200" : "text-slate-400"}`}>
                      {lesson.estimatedTime} • {lesson.difficulty}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Card B: Bento Lesson Concepts Document */}
          <section id="bento-concepts" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex-1 flex flex-col min-h-[420px] max-h-[640px] overflow-hidden">
            <div className="mb-4">
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider border border-indigo-100">
                  當前單元 {currentLesson.id}
                </span>
                <span className="bg-amber-50 text-amber-700 text-[10px] font-black px-2 py-0.5 rounded border border-amber-100">
                  ⚡ 預計 {currentLesson.estimatedTime} 學習
                </span>
              </div>
              <h2 className="text-lg font-black text-slate-800 flex items-center gap-1">
                {currentLesson.title}
              </h2>
              <p className="text-xs text-slate-400 font-semibold mt-1">
                「{currentLesson.summary}」
              </p>
            </div>

            {/* Scrollable doc concept content */}
            <div className="flex-1 pr-1 overflow-y-auto text-slate-600 border-t border-slate-100 pt-4 leading-relaxed scrollbar-thin">
              {renderConceptMarkdown(currentLesson.concept)}
            </div>

            {/* Target Practice prompt footer inside lesson card */}
            <div className="mt-4 pt-4 border-t border-indigo-100 bg-indigo-50/40 p-3 rounded-xl border border-dashed text-slate-800">
              <h4 className="text-xs font-black text-indigo-900 mb-2 underline decoration-indigo-300 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-indigo-600" />
                本課挑戰任務目標
              </h4>
              <p className="text-xs leading-relaxed text-indigo-950 font-medium whitespace-pre-line">
                {currentLesson.exercisePrompt}
              </p>
            </div>
          </section>

        </div>

        {/* ROW COLUMN 2: Coding editor and execution output simulator */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-5">
          
          {/* Card C: Bento Code Editor IDE */}
          <section id="bento-editor" className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl flex flex-col relative h-[360px] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-905">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider">main.py</span>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-[9px] bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded">
                  支援 Tab 縮排與 Ctrl+Enter 執行
                </span>
                <button
                  onClick={resetLessonCode}
                  className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-white transition-colors bg-slate-800 px-2 py-1 rounded border border-slate-700"
                  title="重設程式碼"
                >
                  <RotateCcw className="w-3 h-3" />
                  重設
                </button>
              </div>
            </div>

            {/* Custom Interactive Code IDE Workspace */}
            <div className="flex-1 flex overflow-hidden">
              {/* Fake coding lines */}
              <div className="w-10 bg-slate-950/40 select-none text-slate-600 text-right pr-3 pl-1 pt-3 font-mono text-xs border-r border-slate-800/80 leading-6">
                {code.split("\n").map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              {/* Text input area */}
              <textarea
                ref={editorRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 p-3 bg-transparent font-mono text-xs leading-6 text-slate-100 border-none outline-none resize-none overflow-y-auto whitespace-pre selection:bg-indigo-500/30"
                placeholder="# 在此開始撰寫你的 Python 程式碼..."
                spellCheck={false}
              />
            </div>

            {/* Interactive Control actions at editor bottom */}
            <div className="px-4 py-3 bg-slate-950/70 border-t border-slate-800/80 flex justify-between items-center">
              <div className="text-[10px] text-slate-500">
                <span>編寫模式: Python 3.x 核心語法區</span>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={simulateCode}
                  className="px-4 py-1.5 bg-slate-700 text-white rounded-lg text-xs font-bold hover:bg-slate-600 transition-all flex items-center gap-1"
                >
                  <Play className="w-3 w-3 fill-current text-green-400" />
                  執行程式 (F5)
                </button>
                <button 
                  onClick={submitVerification}
                  disabled={isGrading}
                  className={`px-5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-500 transition-all flex items-center gap-1.5 shadow ${
                    isGrading ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGrading ? "AI 評分中..." : "送出 AI 驗證"}
                </button>
              </div>
            </div>
          </section>

          {/* LOWER BENTO GRID Splitted: Terminal Console & AI Review Grading Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
            
            {/* Card D: Bento Terminal Output Log */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-inner flex flex-col h-[280px]">
              <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-emerald-500" />
                  互動式控制台 (Console)
                </h3>
                {simulationResult && (
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    simulationResult.success ? "bg-emerald-950/60 text-emerald-400" : "bg-rose-950/60 text-rose-400"
                  }`}>
                    {simulationResult.success ? "✓ 模擬成功" : "⚠ 語法出錯"}
                  </span>
                )}
              </div>

              <div className="flex-1 font-mono text-xs space-y-2 overflow-y-auto text-slate-300 pr-1">
                <p className="text-slate-500 select-none">$ python main.py</p>
                
                {simulationResult ? (
                  <>
                    {simulationResult.output ? (
                      <div className="whitespace-pre-wrap text-white leading-relaxed font-semibold bg-slate-950/50 p-2.5 rounded-lg border border-slate-800">
                        {simulationResult.output}
                      </div>
                    ) : (
                      <div className="italic text-slate-500">(無程式外部輸出，請確認是否有使用 print 語句印出內容)</div>
                    )}

                    {/* Show extracted simulator memory variables key-values if success */}
                    {Object.keys(simulationResult.variables).length > 0 && (
                      <div className="bg-indigo-950/20 p-2.5 rounded-lg border border-indigo-900/40 mt-3">
                        <span className="text-[10px] text-indigo-400 font-bold block mb-1">📋 偵測到記憶體變數狀態：</span>
                        <div className="grid grid-cols-2 gap-1 text-[11px]">
                          {Object.entries(simulationResult.variables).map(([key, val]) => (
                            <div key={key} className="bg-slate-950/30 px-2 py-0.5 rounded border border-slate-800 truncate">
                              <span className="text-pink-400 font-medium">{key}</span>: <span className="text-indigo-300">{val}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {simulationResult.error && (
                      <div className="p-3 rounded-lg bg-rose-950/40 text-rose-300 border border-rose-900/50 whitespace-pre-line leading-relaxed">
                        {simulationResult.error}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-slate-500 gap-2 italic">
                    <Code className="w-8 h-8 text-slate-700 animate-pulse" />
                    <span>尚未執行。請在上方編寫後點擊「執行程式」</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card E: Bento AI Grading Report */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col h-[280px] overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  AI 智能自動批改機制
                </h3>
                {gradingResult && (
                  <div className="flex items-center gap-1">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      gradingResult.passed ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {gradingResult.passed ? "✓ 通關成功" : "請優化再試"}
                    </span>
                    <span className="bg-indigo-50 text-indigo-800 font-bold text-xs px-2 py-0.5 rounded-full border border-indigo-100">
                      Score: {gradingResult.score}分
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto pr-1">
                {isGrading ? (
                  <div className="h-full flex flex-col justify-center items-center gap-3">
                    <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin"></div>
                    <p className="text-xs text-slate-400 font-bold animate-pulse">正在調研 API 分析程式碼合規性與執行流...</p>
                  </div>
                ) : gradingResult ? (
                  <div className="space-y-3.5">
                    {/* Score showcase */}
                    <div className="p-3 bg-gradient-to-r from-slate-50 to-indigo-50/30 rounded-xl border border-indigo-100/50 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
                          gradingResult.passed ? "bg-green-500 text-white" : "bg-amber-500 text-white"
                        }`}>
                          {gradingResult.passed ? "✓" : "!"}
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-800">{gradingResult.passed ? "通過測試！大展身手" : "未完全通過預期邏輯"}</p>
                          <p className="text-[10px] text-slate-400 font-medium">系統綜合評級結果</p>
                        </div>
                      </div>
                      <span className="text-2xl font-black text-slate-800">{gradingResult.score}</span>
                    </div>

                    {/* Detailed AI comment review feedback */}
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">助教評語：</span>
                      <p className="text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 leading-relaxed text-slate-700 italic">
                        "{gradingResult.feedback}"
                      </p>
                    </div>

                    {/* Smart Hint suggest */}
                    {gradingResult.hint && (
                      <div className="p-2.5 bg-amber-50 text-amber-950 rounded-lg border border-amber-100 text-[11px] leading-relaxed flex gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">關卡智慧提示：</span>
                          <span>{gradingResult.hint}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-slate-500 italic gap-2 py-4">
                    <Sparkles className="w-8 h-8 text-slate-300 animate-bounce" />
                    <p className="text-xs text-center font-semibold text-slate-400">
                      「想知道自己的 Python 寫得好不好？」<br />
                      完成後點擊 <span className="font-bold text-indigo-600">送出 AI 驗證</span> 為您批改
                    </p>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* FOOTER SPLITTED BENTO CHAT: Floating Live-Support AI Companion Widget */}
      <section id="bento-chat-widget" className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row h-[320px]">
        {/* Left Intro of AI Assistant */}
        <div className="w-full md:w-1/3 bg-slate-50 p-5 border-b md:border-b-0 md:border-r border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <h3 className="text-xs font-black text-indigo-900 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                Live 智慧 AI 助教
              </h3>
            </div>
            <h4 className="text-sm font-black text-slate-800">有任何 Python 問號嗎？</h4>
            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              AI 助教正坐在你的身旁，她隨時能看到你寫的程式碼，並在背後幫你查找錯字、解釋 \`for\` 與 \`while\` 迴圈的本質，或給你一步步思考的靈感！
            </p>
          </div>

          <div className="pt-4 md:pt-0">
            <button
              onClick={askTutorForHelp}
              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <Lightbulb className="w-4 h-4" />
              💡 一鍵向助教請求分析程式碼
            </button>
          </div>
        </div>

        {/* Right Chat list & Input box */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          {/* Chat scrolling log */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 leading-relaxed bg-slate-50/20">
            {chatMessages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar */}
                <div className={`w-7.5 h-7.5 rounded-full flex items-center justify-center text-xs font-black shadow-sm ${
                  msg.sender === "user" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-indigo-700"
                }`}>
                  {msg.sender === "user" ? "Me" : "AI"}
                </div>
                
                {/* Bubble */}
                <div>
                  <div className={`p-3 rounded-2xl text-xs ${
                    msg.sender === "user" 
                      ? "bg-indigo-600 text-white rounded-tr-none" 
                      : "bg-white shadow-sm border border-slate-200 text-slate-800 rounded-tl-none whitespace-pre-line"
                  }`}>
                    {msg.text}
                  </div>
                  <span className={`text-[9px] text-slate-400 mt-1 block ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isTypingTutor && (
              <div className="flex gap-3 mr-auto max-w-[80%]">
                <div className="w-7.5 h-7.5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs text-indigo-700 font-bold">
                  AI
                </div>
                <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Chat inputs footer */}
          <div className="p-3 border-t border-slate-200/80 bg-white flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendChat();
              }}
              placeholder={`輸入您的發問（例如：「為什麼這行代碼會出現語法錯誤？」）`}
              className="flex-1 px-4 py-2 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-indigo-500 transition-all font-medium py-2.5"
            />
            <button
              onClick={() => handleSendChat()}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow shadow-indigo-100 flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* BENTO FOOTER SPECIFICATION STATS */}
      <footer className="mt-8 pt-4 border-t border-slate-200/60 flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">
        <div className="flex flex-wrap gap-4">
          <span>熱鍵: Ctrl + Enter 執行</span>
          <span>•</span>
          <span>環境基準: Python v3.11 核心子集</span>
          <span>•</span>
          <span>核心模型: Gemini 3.5 Flash</span>
        </div>
        <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2.5 py-1 rounded-full border border-green-200">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
          <span>教學伺服器: 在線正常</span>
        </div>
      </footer>
    </div>
  );
}
