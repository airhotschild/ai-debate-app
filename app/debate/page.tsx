"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Send, User, Bot, Sparkles } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Message = {
    id: string;
    role: "user" | "ai";
    content: string;
    timestamp: Date;
};

export default function DebatePage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            role: "ai",
            content:
                "Welcome to the arena. I am ready to debate any topic you choose. State your position, and I will challenge it.",
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsTyping(true);

        // Mock AI response
        setTimeout(() => {
            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                content: generateMockResponse(userMessage.content),
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, aiMessage]);
            setIsTyping(false);
        }, 1500);
    };

    return (
        <div className="flex h-screen flex-col bg-black text-zinc-50">
            {/* Header */}
            <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/50 px-6 py-4 backdrop-blur-xl">
                <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="text-sm font-medium">Back to Home</span>
                </Link>
                <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="text-sm font-medium text-zinc-300">AI Online</span>
                </div>
            </header>

            {/* Chat Area */}
            <main className="flex-1 overflow-y-auto p-6">
                <div className="mx-auto flex max-w-3xl flex-col gap-6">
                    <AnimatePresence initial={false}>
                        {messages.map((message) => (
                            <motion.div
                                key={message.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className={cn(
                                    "flex w-full gap-4",
                                    message.role === "user" ? "justify-end" : "justify-start"
                                )}
                            >
                                {message.role === "ai" && (
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 ring-1 ring-indigo-500/50">
                                        <Bot className="h-4 w-4 text-indigo-500" />
                                    </div>
                                )}
                                <div
                                    className={cn(
                                        "relative max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed",
                                        message.role === "user"
                                            ? "bg-white text-black"
                                            : "bg-zinc-900 text-zinc-300 ring-1 ring-zinc-800"
                                    )}
                                >
                                    {message.content}
                                </div>
                                {message.role === "user" && (
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
                                        <User className="h-4 w-4 text-white" />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {isTyping && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center gap-2 text-xs text-zinc-500"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10 ring-1 ring-indigo-500/50">
                                <Sparkles className="h-3 w-3 animate-pulse text-indigo-500" />
                            </div>
                            <span>AI is thinking...</span>
                        </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </main>

            {/* Input Area */}
            <div className="border-t border-zinc-800 bg-zinc-950 p-6">
                <div className="mx-auto max-w-3xl">
                    <form
                        onSubmit={handleSendMessage}
                        className="relative flex items-center gap-2"
                    >
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your argument..."
                            className="h-12 pr-12 text-base"
                            autoFocus
                        />
                        <Button
                            type="submit"
                            size="sm"
                            className="absolute right-2 top-2 h-8 w-8 rounded-full p-0"
                            disabled={!input.trim() || isTyping}
                        >
                            <Send className="h-4 w-4" />
                            <span className="sr-only">Send</span>
                        </Button>
                    </form>
                    <p className="mt-3 text-center text-xs text-zinc-500">
                        AI can make mistakes. Verify important information.
                    </p>
                </div>
            </div>
        </div>
    );
}

function generateMockResponse(input: string): string {
    const responses = [
        "That's an interesting perspective, but have you considered the economic implications?",
        "I see your point. However, historical data suggests a different outcome in similar scenarios.",
        "While that may be true in theory, practical application often faces significant hurdles.",
        "Your argument relies heavily on anecdotal evidence. Can you provide statistical backing?",
        "Let's play devil's advocate: what if the opposite were true? How would that change your conclusion?",
        "A valid point, but it overlooks the sociological impact on marginalized communities.",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}
