"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, Bot, Sparkles, Settings, Play, Square } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useApiKeyStore } from "@/lib/store";

type Message = {
    id: string;
    role: "user" | "ai";
    sender: "Proponent" | "Opponent" | "Moderator";
    content: string;
    timestamp: Date;
    provider?: string;
};

const MODELS = {
    openai: ["gpt-4o", "gpt-4-turbo"],
    anthropic: ["claude-3-opus-20240229", "claude-3-sonnet-20240229"],
    google: ["gemini-pro", "gemini-1.5-pro"],
    xai: ["grok-beta"],
    deepseek: ["deepseek-chat"],
    manus: ["manus-1"],
};

export default function ArenaPage() {
    const { apiKeys } = useApiKeyStore();
    const [messages, setMessages] = useState<Message[]>([]);
    const [topic, setTopic] = useState("");
    const [isDebating, setIsDebating] = useState(false);
    const [turn, setTurn] = useState<"Proponent" | "Opponent">("Proponent");

    const [proponentConfig, setProponentConfig] = useState({ provider: "openai", model: "gpt-4o" });
    const [opponentConfig, setOpponentConfig] = useState({ provider: "anthropic", model: "claude-3-opus-20240229" });

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const startDebate = () => {
        if (!topic.trim()) return;
        setIsDebating(true);
        setMessages([
            {
                id: "init",
                role: "ai",
                sender: "Moderator",
                content: `The topic is: "${topic}". Proponent, please state your opening argument.`,
                timestamp: new Date(),
            },
        ]);
        setTurn("Proponent");
        // Trigger first turn
        setTimeout(() => processTurn("Proponent", []), 1000);
    };

    const stopDebate = () => {
        setIsDebating(false);
    };

    const processTurn = async (currentTurn: "Proponent" | "Opponent", history: Message[]) => {
        if (!isDebating) return;

        const config = currentTurn === "Proponent" ? proponentConfig : opponentConfig;
        const otherSide = currentTurn === "Proponent" ? "Opponent" : "Proponent";

        // Construct context for the AI
        const contextMessages = [
            { role: "system", content: `You are debating the topic: "${topic}". You are the ${currentTurn}. Your goal is to win the debate against the ${otherSide}. Keep your responses concise (max 2 paragraphs).` },
            ...history.map(m => ({
                role: m.sender === currentTurn ? "assistant" : "user",
                content: m.content
            }))
        ];

        // Add "thinking" state
        const thinkingId = Date.now().toString();
        setMessages(prev => [...prev, {
            id: thinkingId,
            role: "ai",
            sender: currentTurn,
            content: "Thinking...",
            timestamp: new Date(),
            provider: config.provider
        }]);

        try {
            const apiKey = apiKeys[config.provider as keyof typeof apiKeys];
            if (!apiKey) throw new Error(`No API Key for ${config.provider}`);

            const res = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": apiKey,
                },
                body: JSON.stringify({
                    messages: contextMessages,
                    provider: config.provider,
                    model: config.model,
                    manusBaseUrl: apiKeys.manusBaseUrl
                }),
            });

            const data = await res.json();

            // Remove thinking message and add real response
            setMessages(prev => {
                const filtered = prev.filter(m => m.id !== thinkingId);
                return [...filtered, {
                    id: Date.now().toString(),
                    role: "ai",
                    sender: currentTurn,
                    content: data.content || data.error || "Error generating response",
                    timestamp: new Date(),
                    provider: config.provider
                }];
            });

            // Schedule next turn
            if (isDebating) {
                setTurn(otherSide);
                setTimeout(() => {
                    // We need to pass the UPDATED history to the next turn
                    // Since state updates are async, we should reconstruct history from the functional update or just pass the new message
                    // For simplicity in this loop, we'll just re-read messages in the next effect or use a ref, 
                    // but here I'll just pass the accumulated history + new message.
                    const newMessage = { role: "user", content: data.content };
                    // Note: The mapping above in contextMessages treats "sender === currentTurn" as assistant.
                    // For the NEXT turn, the "user" is the one who just spoke.
                    // Actually, it's easier to just let the state update and have a useEffect trigger the next turn?
                    // No, useEffect loops can be tricky. Let's just chain it recursively.
                    processTurn(otherSide, [...history, { id: "x", role: "user", sender: currentTurn, content: data.content, timestamp: new Date() }]);
                }, 5000); // 5 second delay for readability
            }

        } catch (error: any) {
            setMessages(prev => prev.map(m => m.id === thinkingId ? { ...m, content: `Error: ${error.message}` } : m));
            setIsDebating(false);
        }
    };

    // Ref to track isDebating for the recursive function
    const isDebatingRef = useRef(isDebating);
    useEffect(() => { isDebatingRef.current = isDebating; }, [isDebating]);

    // Re-implement processTurn to use Ref to break loop if stopped
    const processTurnRef = async (currentTurn: "Proponent" | "Opponent", history: any[]) => {
        if (!isDebatingRef.current) return;

        const config = currentTurn === "Proponent" ? proponentConfig : opponentConfig;
        const otherSide = currentTurn === "Proponent" ? "Opponent" : "Proponent";

        // Add thinking placeholder
        const thinkingId = Date.now().toString();
        setMessages(prev => [...prev, {
            id: thinkingId,
            role: "ai",
            sender: currentTurn,
            content: "Thinking...",
            timestamp: new Date(),
            provider: config.provider
        }]);

        try {
            const apiKey = apiKeys[config.provider as keyof typeof apiKeys];
            if (!apiKey) throw new Error(`Missing API Key for ${config.provider}`);

            const contextMessages = [
                { role: "system", content: `You are debating the topic: "${topic}". You are the ${currentTurn}. Your goal is to win the debate against the ${otherSide}. Keep your responses concise (max 2 paragraphs).` },
                ...history.map((m: any) => ({
                    role: m.sender === currentTurn ? "assistant" : "user",
                    content: m.content
                }))
            ];

            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-api-key": apiKey },
                body: JSON.stringify({
                    messages: contextMessages,
                    provider: config.provider,
                    model: config.model,
                    manusBaseUrl: apiKeys.manusBaseUrl
                }),
            });
            const data = await res.json();
            const content = data.content || data.error || "Error";

            setMessages(prev => prev.map(m => m.id === thinkingId ? { ...m, content } : m));

            if (isDebatingRef.current) {
                setTurn(otherSide);
                setTimeout(() => {
                    processTurnRef(otherSide, [...history, { sender: currentTurn, content }]);
                }, 3000);
            }
        } catch (e: any) {
            setMessages(prev => prev.map(m => m.id === thinkingId ? { ...m, content: `Error: ${e.message}` } : m));
            setIsDebating(false);
        }
    };

    // Wrapper to start
    const handleStart = () => {
        if (!topic.trim()) return;
        setIsDebating(true);
        setMessages([{ id: "init", role: "ai", sender: "Moderator", content: `Topic: ${topic}`, timestamp: new Date() }]);
        setTurn("Proponent");
        setTimeout(() => processTurnRef("Proponent", []), 1000);
    };


    return (
        <div className="flex h-screen flex-col bg-black text-zinc-50">
            <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/50 px-6 py-4 backdrop-blur-xl">
                <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="text-sm font-medium">Back to Home</span>
                </Link>
                <div className="flex items-center gap-4">
                    <Link href="/settings">
                        <Button variant="ghost" size="sm"><Settings className="h-4 w-4" /></Button>
                    </Link>
                </div>
            </header>

            <main className="flex-1 flex overflow-hidden">
                {/* Sidebar Config */}
                <aside className="w-80 border-r border-zinc-800 bg-zinc-900/50 p-6 flex flex-col gap-6 overflow-y-auto">
                    <div>
                        <h2 className="text-lg font-semibold mb-4 text-indigo-400">Proponent</h2>
                        <div className="space-y-3">
                            <label className="text-xs text-zinc-400">Provider</label>
                            <select
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2 text-sm"
                                value={proponentConfig.provider}
                                onChange={(e) => setProponentConfig({ ...proponentConfig, provider: e.target.value, model: MODELS[e.target.value as keyof typeof MODELS][0] })}
                            >
                                {Object.keys(MODELS).map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
                            </select>
                            <label className="text-xs text-zinc-400">Model</label>
                            <select
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2 text-sm"
                                value={proponentConfig.model}
                                onChange={(e) => setProponentConfig({ ...proponentConfig, model: e.target.value })}
                            >
                                {MODELS[proponentConfig.provider as keyof typeof MODELS].map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="h-px bg-zinc-800" />

                    <div>
                        <h2 className="text-lg font-semibold mb-4 text-rose-400">Opponent</h2>
                        <div className="space-y-3">
                            <label className="text-xs text-zinc-400">Provider</label>
                            <select
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2 text-sm"
                                value={opponentConfig.provider}
                                onChange={(e) => setOpponentConfig({ ...opponentConfig, provider: e.target.value, model: MODELS[e.target.value as keyof typeof MODELS][0] })}
                            >
                                {Object.keys(MODELS).map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
                            </select>
                            <label className="text-xs text-zinc-400">Model</label>
                            <select
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-md p-2 text-sm"
                                value={opponentConfig.model}
                                onChange={(e) => setOpponentConfig({ ...opponentConfig, model: e.target.value })}
                            >
                                {MODELS[opponentConfig.provider as keyof typeof MODELS].map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="mt-auto space-y-4">
                        <label className="text-sm font-medium">Debate Topic</label>
                        <Input
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g. Is AI conscious?"
                        />
                        {!isDebating ? (
                            <Button onClick={handleStart} className="w-full bg-green-600 hover:bg-green-700 text-white">
                                <Play className="h-4 w-4 mr-2" /> Start Debate
                            </Button>
                        ) : (
                            <Button onClick={stopDebate} className="w-full bg-red-600 hover:bg-red-700 text-white">
                                <Square className="h-4 w-4 mr-2" /> Stop Debate
                            </Button>
                        )}
                    </div>
                </aside>

                {/* Arena Chat */}
                <div className="flex-1 bg-black p-6 overflow-y-auto flex flex-col gap-4">
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "max-w-3xl w-full p-4 rounded-xl border",
                                msg.sender === "Proponent" ? "self-start border-indigo-900/50 bg-indigo-950/10" :
                                    msg.sender === "Opponent" ? "self-end border-rose-900/50 bg-rose-950/10" :
                                        "self-center border-zinc-800 bg-zinc-900 text-center text-zinc-400 italic"
                            )}
                        >
                            <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider opacity-70">
                                {msg.sender === "Proponent" && <span className="text-indigo-400">Proponent ({proponentConfig.provider})</span>}
                                {msg.sender === "Opponent" && <span className="text-rose-400">Opponent ({opponentConfig.provider})</span>}
                                {msg.sender === "Moderator" && <span>Moderator</span>}
                            </div>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </main>
        </div>
    );
}
