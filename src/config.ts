import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";

export type Provider = "openai" | "gemini" | "ollama";

const CONFIG_DIR = path.join(os.homedir(), ".ccproxy");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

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

const OLLAMA_MODELS = new Set([
  "llama3.3", "llama3.2", "llama3.1", "llama3",
  "mistral", "mixtral", "codellama", "phi4", "phi3",
  "deepseek-r1", "deepseek-coder", "qwen2.5", "qwen2",
  "gemma3", "gemma2",
]);

interface ProviderConfig {
  apiKey?: string;
  apiBase?: string;
  bigModel?: string;
  smallModel?: string;
}

interface ConfigSchema {
  preferredProvider?: Provider;
  providers?: Record<string, ProviderConfig>;
  port?: number;
  verbose?: number; // 0, 1, 2
}

class Config {
  preferredProvider: Provider;
  providers: Record<Provider, ProviderConfig>;
  port: number;
  verbose: number;

  readonly openaiModels = OPENAI_MODELS;
  readonly geminiModels = GEMINI_MODELS;
  readonly ollamaModels = OLLAMA_MODELS;

  constructor() {
    if (!fs.existsSync(CONFIG_DIR)) {
      fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }

    const fileConfig = this.loadFromFile();
    const isNewConfig = !fs.existsSync(CONFIG_FILE) || Object.keys(fileConfig).length === 0;

    this.preferredProvider = fileConfig.preferredProvider ?? "openai";
    this.port = fileConfig.port ?? 8082;
    this.verbose = fileConfig.verbose ?? 0;

    this.providers = {
      openai: {
        apiKey: fileConfig.providers?.openai?.apiKey ?? "",
        bigModel: fileConfig.providers?.openai?.bigModel ?? "gpt-4o",
        smallModel: fileConfig.providers?.openai?.smallModel ?? "gpt-4o-mini",
      },
      gemini: {
        apiKey: fileConfig.providers?.gemini?.apiKey ?? "",
        bigModel: fileConfig.providers?.gemini?.bigModel ?? "gemini-2.0-flash",
        smallModel: fileConfig.providers?.gemini?.smallModel ?? "gemini-1.5-flash",
      },
      ollama: {
        apiBase: fileConfig.providers?.ollama?.apiBase ?? "http://localhost:11434",
        bigModel: fileConfig.providers?.ollama?.bigModel ?? "llama3.3",
        smallModel: fileConfig.providers?.ollama?.smallModel ?? "llama3.2",
      },
    };

    if (isNewConfig) {
      this.save({});
    }
  }

  get bigModel(): string { return this.providers[this.preferredProvider].bigModel!; }
  get smallModel(): string { return this.providers[this.preferredProvider].smallModel!; }
  get openaiApiKey(): string { return this.providers.openai.apiKey!; }
  get geminiApiKey(): string { return this.providers.gemini.apiKey!; }
  get ollamaApiBase(): string { return this.providers.ollama.apiBase!; }

  private loadFromFile(): ConfigSchema {
    if (fs.existsSync(CONFIG_FILE)) {
      try {
        const content = fs.readFileSync(CONFIG_FILE, "utf-8");
        return content ? JSON.parse(content) : {};
      } catch (e) {
        console.error("Failed to parse config file:", e);
      }
    }
    return {};
  }

  save(updates: ConfigSchema) {
    try {
      // 1. Update in-memory state with the provided delta
      if (updates.preferredProvider) this.preferredProvider = updates.preferredProvider;
      if (updates.port) this.port = updates.port;
      if (updates.verbose !== undefined) this.verbose = updates.verbose;
      if (updates.providers) {
        for (const p in updates.providers) {
          const prov = p as Provider;
          this.providers[prov] = { 
            ...this.providers[prov], 
            ...updates.providers[prov] 
          };
        }
      }

      // 2. Serialize the ENTIRE current state
      const fullConfig: ConfigSchema = {
        preferredProvider: this.preferredProvider,
        port: this.port,
        verbose: this.verbose,
        providers: this.providers
      };

      // 3. Write to file
      if (!fs.existsSync(CONFIG_DIR)) {
        fs.mkdirSync(CONFIG_DIR, { recursive: true });
      }
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(fullConfig, null, 2));
    } catch (e) {
      console.error("Failed to save config file:", e);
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
    return this.preferredProvider;
  }

  summary() {
    return {
      preferredProvider: this.preferredProvider,
      port: this.port,
      verbose: this.verbose,
      providers: this.providers
    };
  }
}

export const config = new Config();
