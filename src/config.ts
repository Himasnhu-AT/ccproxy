import * as dotenv from "dotenv";
dotenv.config();

export type Provider = "openai" | "gemini" | "ollama";

const OPENAI_MODELS = new Set([
  "o3-mini", "o1", "o1-mini", "o1-pro",
  "gpt-4.5-preview", "gpt-4o", "gpt-4o-audio-preview",
  "chatgpt-4o-latest", "gpt-4o-mini", "gpt-4o-mini-audio-preview",
  "gpt-4.1", "gpt-4.1-mini", "gpt-4.1-nano",
]);

const GEMINI_MODELS = new Set([
  "gemini-2.5-pro", "gemini-2.5-flash",
  "gemini-2.5-pro-preview-03-25", "gemini-2.0-flash",
  "gemini-1.5-pro", "gemini-1.5-flash",
]);

// Ollama models are user-defined; we treat anything not in the above sets + ollama provider as ollama
const OLLAMA_MODELS = new Set([
  "llama3.3", "llama3.2", "llama3.1", "llama3",
  "mistral", "mixtral", "codellama", "phi4", "phi3",
  "deepseek-r1", "deepseek-coder", "qwen2.5", "qwen2",
  "gemma3", "gemma2",
]);

class Config {
  readonly preferredProvider: Provider;
  readonly bigModel: string;
  readonly smallModel: string;
  readonly openaiApiKey: string;
  readonly geminiApiKey: string;
  readonly ollamaApiBase: string;
  readonly port: number;
  readonly verbose: boolean;

  readonly openaiModels = OPENAI_MODELS;
  readonly geminiModels = GEMINI_MODELS;
  readonly ollamaModels = OLLAMA_MODELS;

  constructor() {
    this.preferredProvider = (process.env.PREFERRED_PROVIDER as Provider) ?? "openai";
    this.openaiApiKey = process.env.OPENAI_API_KEY ?? "";
    this.geminiApiKey = process.env.GEMINI_API_KEY ?? "";
    this.ollamaApiBase = process.env.OLLAMA_API_BASE ?? "http://localhost:11434";
    this.port = parseInt(process.env.PORT ?? "8082", 10);
    this.verbose = process.env.VERBOSE === "true";

    // Defaults based on provider
    if (this.preferredProvider === "gemini") {
      this.bigModel = process.env.BIG_MODEL ?? "gemini-2.5-pro";
      this.smallModel = process.env.SMALL_MODEL ?? "gemini-2.5-flash";
    } else if (this.preferredProvider === "ollama") {
      this.bigModel = process.env.BIG_MODEL ?? "llama3.3";
      this.smallModel = process.env.SMALL_MODEL ?? "llama3.2";
    } else {
      this.bigModel = process.env.BIG_MODEL ?? "gpt-4.1";
      this.smallModel = process.env.SMALL_MODEL ?? "gpt-4.1-mini";
    }
  }

  isOpenAIModel(model: string): boolean {
    return this.openaiModels.has(model);
  }

  isGeminiModel(model: string): boolean {
    return this.geminiModels.has(model);
  }

  isOllamaModel(model: string): boolean {
    return this.ollamaModels.has(model);
  }

  resolveProvider(model: string): Provider {
    if (this.isOpenAIModel(model)) return "openai";
    if (this.isGeminiModel(model)) return "gemini";
    if (this.isOllamaModel(model)) return "ollama";
    // If unknown, fall back to preferred
    return this.preferredProvider;
  }

  summary() {
    return {
      provider: this.preferredProvider,
      bigModel: this.bigModel,
      smallModel: this.smallModel,
    };
  }
}

export const config = new Config();
