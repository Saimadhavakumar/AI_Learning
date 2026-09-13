import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";

type Message = {
  id: string;
  sender: "user" | "tutor";
  text: string;
  intent?: string;
  suggestedAction?: string;
};

export const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "tutor",
      text: "Hello! I am your Personal AI Learning Tutor. I automatically understand your current roadmap, level, weak concepts, and recent performance. How can I help you learn today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendQuery = async (queryText: string) => {
    if (!queryText.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: queryText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<any>("/learning/tutor/chat", {
        method: "POST",
        body: JSON.stringify({ message: queryText }),
      });

      const tutorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "tutor",
        text: res.data?.reply || "I'm processing your request.",
        intent: res.data?.intent,
        suggestedAction: res.data?.suggestedAction,
      };

      setMessages((prev) => [...prev, tutorMsg]);
    } catch (error: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "tutor",
        text: "Sorry, I encountered an issue connecting to the AI Tutor. Please try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800 bg-slate-950/80 p-4 sticky top-0 z-10 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold"
            >
              ← Dashboard
            </button>
            <h1 className="text-base font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Personal AI Tutor
            </h1>
          </div>
          <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded">
            Context Aware
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 p-4 pb-36">
        <div className="space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 space-y-2 ${
                  msg.sender === "user"
                    ? "bg-emerald-500 text-slate-950 rounded-br-none font-medium"
                    : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none shadow-lg"
                }`}
              >
                <div className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</div>
                {msg.suggestedAction && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-emerald-400 font-mono">
                      Action: {msg.suggestedAction}
                    </span>
                    <button
                      onClick={() => navigate("/dashboard")}
                      className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded hover:bg-emerald-500/30"
                    >
                      View on Dashboard →
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-bl-none px-5 py-3 text-xs flex gap-1.5 items-center">
                <span>AI Tutor thinking</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse delay-100"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="fixed bottom-0 w-full border-t border-slate-800 bg-slate-950/95 backdrop-blur p-4 space-y-3">
        <div className="mx-auto max-w-4xl space-y-3">
          {/* Quick Intent Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              "Explain simpler",
              "Give an example",
              "Give me a hint",
              "Why was my answer wrong?",
              "What should I learn next?",
            ].map((pill) => (
              <button
                key={pill}
                onClick={() => sendQuery(pill)}
                disabled={loading}
                className="shrink-0 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 transition"
              >
                💡 {pill}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your AI tutor anything about your learning roadmap..."
              className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
            >
              Send
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
};
