#!/usr/bin/env node
// CLI wrapper - allows: claude-code-proxy [--port 8082] [--provider openai]
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    port: { type: "string", short: "p" },
    provider: { type: "string" },
    "big-model": { type: "string" },
    "small-model": { type: "string" },
    "ollama-base": { type: "string" },
    verbose: { type: "boolean", short: "v" },
    help: { type: "boolean", short: "h" },
  },
  strict: false,
});

if (values.help) {
  console.log(`
claude-code-proxy - Use Claude Code with any AI provider

USAGE
  claude-code-proxy [options]

OPTIONS
  -p, --port <port>         Port to listen on (default: 8082)
  --provider <name>         Preferred provider: openai | gemini | ollama (default: openai)
  --big-model <model>       Model for sonnet/large requests
  --small-model <model>     Model for haiku/small requests
  --ollama-base <url>       Ollama base URL (default: http://localhost:11434)
  -v, --verbose             Show detailed request/response logs
  -h, --help                Show this help

ENVIRONMENT VARIABLES
  OPENAI_API_KEY            OpenAI API key
  GEMINI_API_KEY            Google Gemini API key
  OLLAMA_API_BASE           Ollama base URL
  PREFERRED_PROVIDER        openai | gemini | ollama
  BIG_MODEL                 Model for large requests
  SMALL_MODEL               Model for small requests
  PORT                      Server port
  VERBOSE                   Set to "true" for verbose logging

EXAMPLES
  # Use OpenAI
  OPENAI_API_KEY=sk-... claude-code-proxy

  # Use Gemini
  GEMINI_API_KEY=AIza... claude-code-proxy --provider gemini

  # Use Ollama (local) with verbose logging
  claude-code-proxy --provider ollama -v

  # Then connect Claude Code:
  ANTHROPIC_BASE_URL=http://localhost:8082 claude
`);
  process.exit(0);
}

// Inject CLI args as env vars before importing server
if (values.port) process.env.PORT = values.port as string;
if (values.provider) process.env.PREFERRED_PROVIDER = values.provider as string;
if (values["big-model"]) process.env.BIG_MODEL = values["big-model"] as string;
if (values["small-model"]) process.env.SMALL_MODEL = values["small-model"] as string;
if (values["ollama-base"]) process.env.OLLAMA_API_BASE = values["ollama-base"] as string;
if (values.verbose) process.env.VERBOSE = "true";

// Dynamic import after env vars are set
await import("./server.js");
