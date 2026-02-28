import { CreateMLCEngine, MLCEngine, InitProgressReport } from "@mlc-ai/web-llm";

export const DEFAULT_MODEL = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";

export interface Message {
    role: "user" | "assistant" | "system";
    content: string;
}

export type ProgressCallback = (report: InitProgressReport) => void;

let engine: MLCEngine | null = null;

export async function checkWebGPU(): Promise<boolean> {
    const nav = navigator as any;
    if (!nav.gpu) {
        console.warn("WebGPU is not supported on this browser.");
        return false;
    }
    try {
        const adapter = await nav.gpu.requestAdapter();
        return !!adapter;
    } catch (e) {
        console.error("WebGPU adapter request failed:", e);
        return false;
    }
}

export async function getEngine(
    selectedModel: string = DEFAULT_MODEL,
    onProgress: ProgressCallback
): Promise<MLCEngine> {
    console.log(`Initialising engine for model: ${selectedModel}`);

    if (engine) {
        console.log("Using existing engine instance.");
        return engine;
    }

    const hasWebGPU = await checkWebGPU();
    if (!hasWebGPU) {
        throw new Error("WebGPU is not supported or could not be initialized. Please use a compatible browser like Chrome, Edge, or latest Safari.");
    }

    try {
        engine = await CreateMLCEngine(selectedModel, {
            initProgressCallback: (report) => {
                console.log(`Init Progress: ${report.text} (${Math.round(report.progress * 100)}%)`);
                onProgress(report);
            },
        });
        console.log("Engine initialization successful.");
        return engine;
    } catch (error) {
        console.error("CreateMLCEngine failed:", error);
        throw error;
    }
}

export async function clearChat() {
    if (engine) {
        await engine.resetChat();
    }
}
