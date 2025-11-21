import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { messages, provider, model, manusBaseUrl } = await req.json();
        const apiKey = req.headers.get("x-api-key");

        if (!apiKey) {
            return NextResponse.json(
                { error: "API Key is required" },
                { status: 401 }
            );
        }

        let response;
        let data;

        switch (provider) {
            case "openai":
            case "xai":
            case "deepseek":
            case "manus":
                // OpenAI Compatible Endpoints
                let baseUrl = "https://api.openai.com/v1";
                if (provider === "xai") baseUrl = "https://api.x.ai/v1";
                if (provider === "deepseek") baseUrl = "https://api.deepseek.com";
                if (provider === "manus") baseUrl = manusBaseUrl || "https://api.manus.ai/v1"; // Fallback or custom

                response = await fetch(`${baseUrl}/chat/completions`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${apiKey}`,
                    },
                    body: JSON.stringify({
                        model: model || "gpt-4o", // Default fallback, client should send model
                        messages: messages,
                    }),
                });
                data = await response.json();
                if (data.error) throw new Error(data.error.message);
                return NextResponse.json({ content: data.choices[0].message.content });

            case "anthropic":
                response = await fetch("https://api.anthropic.com/v1/messages", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-api-key": apiKey,
                        "anthropic-version": "2023-06-01",
                    },
                    body: JSON.stringify({
                        model: model || "claude-3-opus-20240229",
                        messages: messages.map((m: any) => ({
                            role: m.role,
                            content: m.content,
                        })),
                        max_tokens: 1024,
                    }),
                });
                data = await response.json();
                if (data.error) throw new Error(data.error.message);
                return NextResponse.json({ content: data.content[0].text });

            case "google":
                // Gemini API
                response = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/${model || "gemini-pro"
                    }:generateContent?key=${apiKey}`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            contents: messages.map((m: any) => ({
                                role: m.role === "user" ? "user" : "model",
                                parts: [{ text: m.content }],
                            })),
                        }),
                    }
                );
                data = await response.json();
                if (data.error) throw new Error(data.error.message);
                return NextResponse.json({
                    content: data.candidates[0].content.parts[0].text,
                });

            default:
                return NextResponse.json(
                    { error: "Invalid provider" },
                    { status: 400 }
                );
        }
    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json(
            { error: error.message || "An error occurred" },
            { status: 500 }
        );
    }
}
