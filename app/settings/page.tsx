"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useApiKeyStore } from "@/lib/store";

export default function SettingsPage() {
    const { apiKeys, setApiKey } = useApiKeyStore();
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="flex min-h-screen flex-col bg-black text-zinc-50">
            <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/50 px-6 py-4 backdrop-blur-xl">
                <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="text-sm font-medium">Back to Home</span>
                </Link>
                <h1 className="text-lg font-semibold">Settings</h1>
            </header>

            <main className="flex-1 p-6">
                <div className="mx-auto max-w-2xl space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-indigo-500" />
                                API Keys
                            </CardTitle>
                            <CardDescription>
                                Your API keys are stored locally in your browser and are never sent to our servers except to proxy requests to the AI providers.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">OpenAI API Key</label>
                                <Input
                                    type="password"
                                    placeholder="sk-..."
                                    value={apiKeys.openai}
                                    onChange={(e) => setApiKey("openai", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">Anthropic API Key</label>
                                <Input
                                    type="password"
                                    placeholder="sk-ant-..."
                                    value={apiKeys.anthropic}
                                    onChange={(e) => setApiKey("anthropic", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">Google Gemini API Key</label>
                                <Input
                                    type="password"
                                    placeholder="AIza..."
                                    value={apiKeys.google}
                                    onChange={(e) => setApiKey("google", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">xAI (Grok) API Key</label>
                                <Input
                                    type="password"
                                    placeholder="xai-..."
                                    value={apiKeys.xai}
                                    onChange={(e) => setApiKey("xai", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">DeepSeek API Key</label>
                                <Input
                                    type="password"
                                    placeholder="sk-..."
                                    value={apiKeys.deepseek}
                                    onChange={(e) => setApiKey("deepseek", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">Manus API Key (Custom)</label>
                                <Input
                                    type="password"
                                    placeholder="sk-..."
                                    value={apiKeys.manus}
                                    onChange={(e) => setApiKey("manus", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300">Manus Base URL (Optional)</label>
                                <Input
                                    type="text"
                                    placeholder="https://api.manus.ai/v1"
                                    value={apiKeys.manusBaseUrl}
                                    onChange={(e) => setApiKey("manusBaseUrl", e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button onClick={handleSave} className="w-full sm:w-auto">
                            {saved ? "Saved!" : "Save Settings"}
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}
