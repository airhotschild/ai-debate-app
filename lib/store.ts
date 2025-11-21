import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ApiKeyStore {
    apiKeys: {
        openai: string;
        anthropic: string;
        google: string;
        xai: string;
        deepseek: string;
        manus: string;
        manusBaseUrl: string;
    };
    setApiKey: (provider: keyof ApiKeyStore["apiKeys"], key: string) => void;
}

export const useApiKeyStore = create<ApiKeyStore>()(
    persist(
        (set) => ({
            apiKeys: {
                openai: "",
                anthropic: "",
                google: "",
                xai: "",
                deepseek: "",
                manus: "",
                manusBaseUrl: "",
            },
            setApiKey: (provider, key) =>
                set((state) => ({
                    apiKeys: { ...state.apiKeys, [provider]: key },
                })),
        }),
        {
            name: "ai-debate-api-keys",
        }
    )
);
