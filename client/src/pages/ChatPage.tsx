import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../apiClient";

type Message = {
    id: string;
    sender: "user" | "mentor";
    text: string;
};

export const ChatPage: React.FC = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "init",
            sender: "mentor",
            text: "Hi there! I am your AI learning mentor. How can I help you with your coding journey today?",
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

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            sender: "user",
            text: input,
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await apiFetch<any>("/ai/chat", {
                method: "POST",
                body: JSON.stringify({
                    message: userMsg.text,
                    context: {
                        lastMessages: messages.slice(-5).map(m => `${m.sender}: ${m.text}`)
                    }
                }),
            });

            const mentorMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: "mentor",
                text: res.reply || "I am currently processing your request.",
            };

            setMessages((prev) => [...prev, mentorMsg]);
        } catch (error) {
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: "mentor",
                text: "Sorry, I am having trouble connecting right now. Please try again later.",
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-slate-950 text-slate-50">
            <header className="border-b border-slate-800 bg-slate-950/80 p-4 sticky top-0 z-10 backdrop-blur">
                <div className="mx-auto flex max-w-4xl items-center gap-4">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
                    >
                        ← Dashboard
                    </button>
                    <h1 className="text-lg font-bold text-slate-100">AI Mentor Chat</h1>
                </div>
            </header>

            <main className="mx-auto w-full max-w-4xl flex-1 p-4 pb-24">
                <div className="space-y-6">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"
                                }`}
                        >
                            <div
                                className={`max-w-[85%] rounded-2xl px-5 py-3 ${msg.sender === "user"
                                        ? "bg-emerald-500 text-slate-950 rounded-br-none"
                                        : "bg-slate-800 border border-slate-700 text-slate-200 rounded-bl-none"
                                    }`}
                            >
                                <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                    {msg.text}
                                </div>
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="bg-slate-800 border border-slate-700 text-slate-400 rounded-2xl rounded-bl-none px-5 py-3 text-sm flex gap-1 items-center">
                                <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse"></span>
                                <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse delay-100"></span>
                                <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse delay-200"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </main>

            <footer className="fixed bottom-0 w-full border-t border-slate-800 bg-slate-950/90 backdrop-blur p-4">
                <div className="mx-auto max-w-4xl">
                    <form onSubmit={handleSend} className="flex gap-3">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask your AI mentor anything..."
                            className="flex-1 rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition"
                        >
                            Send
                        </button>
                    </form>
                </div>
            </footer>
        </div>
    );
};
