import { CreateMLCEngine, MLCEngine, InitProgressReport } from "@mlc-ai/web-llm";

export const MODELS = [
    { id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", name: "Qwen2.5 (1.5B) - Default", size: "1.2GB" },
    { id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC", name: "Qwen2.5 (0.5B) - Lite / iOS", size: "450MB" },
];

export const DEFAULT_MODEL = MODELS[0].id;

export interface Message {
    role: "user" | "assistant" | "system";
    content: string;
}

export type ProgressCallback = (report: InitProgressReport) => void;

let engine: MLCEngine | null = null;
let currentModelId: string | null = null;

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

    if (engine && currentModelId === selectedModel) {
        console.log("Using existing engine instance.");
        return engine;
    }

    if (engine) {
        console.log(`Model changed from ${currentModelId} to ${selectedModel}. Unloading existing engine.`);
        // Note: In some environments, multiple engine instances may conflict
        // Unloading old engine explicitly is safer
        try {
            await engine.unload();
        } catch (e) {
            console.warn("Unload failed, proceeding with replacement", e);
        }
        engine = null;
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
        currentModelId = selectedModel;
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
