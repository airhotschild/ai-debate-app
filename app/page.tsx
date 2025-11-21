"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Brain, MessageSquare, Zap } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black selection:bg-zinc-800">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-indigo-500 opacity-20 blur-[100px]"></div>
      </div>

      <main className="container mx-auto flex max-w-5xl flex-col items-center gap-12 px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm text-zinc-400 backdrop-blur-xl">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 mr-2"></span>
            AI-Powered Debates
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
            Challenge the <span className="text-indigo-500">Machine</span>.
            <br />
            Sharpen Your Mind.
          </h1>
          <p className="max-w-2xl text-lg text-zinc-400">
            Engage in thought-provoking debates with an advanced AI opponent.
            Choose your topic, pick a side, and see if you can outsmart the
            algorithm.
          </p>
          <div className="flex gap-4">
            <Link href="/arena">
              <Button size="lg" className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white border-none">
                Enter Arena <Brain className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/debate">
              <Button variant="outline" size="lg">
                Quick Demo
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="ghost" size="lg">
                Settings
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="grid w-full gap-6 sm:grid-cols-3"
        >
          <FeatureCard
            icon={<Brain className="h-6 w-6 text-indigo-500" />}
            title="Advanced Logic"
            description="Our AI analyzes your arguments in real-time to provide counter-points."
          />
          <FeatureCard
            icon={<MessageSquare className="h-6 w-6 text-indigo-500" />}
            title="Natural Conversation"
            description="Fluid, context-aware dialogue that feels like debating a human expert."
          />
          <FeatureCard
            icon={<Zap className="h-6 w-6 text-indigo-500" />}
            title="Real-time Scoring"
            description="Get instant feedback on your persuasion, logic, and rhetoric skills."
          />
        </motion.div>
      </main>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="flex flex-col items-center p-6 text-center transition-all hover:bg-zinc-900/80">
      <div className="mb-4 rounded-full bg-zinc-900 p-3 ring-1 ring-zinc-800">
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
      <p className="text-sm text-zinc-400">{description}</p>
    </Card>
  );
}
