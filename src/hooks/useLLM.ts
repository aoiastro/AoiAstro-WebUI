import { useState, useCallback, useRef } from 'react';
import { getEngine, Message, DEFAULT_MODEL, checkWebGPU } from '../lib/webllm';
import { InitProgressReport, MLCEngine } from '@mlc-ai/web-llm';

export function useLLM() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState<InitProgressReport | null>(null);
    const [isEngineReady, setIsEngineReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const engineRef = useRef<MLCEngine | null>(null);

    const initEngine = useCallback(async () => {
        if (engineRef.current) return;
        setLoading(true);
        setError(null);

        try {
            console.log("Hook: Starting engine initialization...");
            const engine = await getEngine(DEFAULT_MODEL, (report) => {
                setProgress(report);
            });
            engineRef.current = engine;
            setIsEngineReady(true);
            console.log("Hook: Engine ready.");
        } catch (err: any) {
            console.error("Hook: Failed to initialize engine:", err);
            setError(err.message || "An unknown error occurred during initialization.");
        } finally {
            setLoading(false);
        }
    }, []);

    const sendMessage = useCallback(async (text: string) => {
        if (!engineRef.current || !text.trim()) return;

        const userMessage: Message = { role: "user", content: text };
        setMessages((prev) => [...prev, userMessage]);
        setLoading(true);

        try {
            const assistantMessage: Message = { role: "assistant", content: "" };
            setMessages((prev) => [...prev, assistantMessage]);

            const chunks = await engineRef.current.chat.completions.create({
                messages: [...messages, userMessage],
                stream: true,
            });

            let fullContent = "";
            for await (const chunk of chunks) {
                const content = chunk.choices[0]?.delta?.content || "";
                fullContent += content;
                setMessages((prev) => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = {
                        ...assistantMessage,
                        content: fullContent,
                    };
                    return newMessages;
                });
            }
        } catch (err: any) {
            console.error("Hook: Failed to send message:", err);
            setError("Failed to generate response. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, [messages]);

    const clearChat = useCallback(async () => {
        if (engineRef.current) {
            await engineRef.current.resetChat();
            setMessages([]);
        }
    }, []);

    return {
        messages,
        loading,
        progress,
        isEngineReady,
        error,
        initEngine,
        sendMessage,
        clearChat,
    };
}
