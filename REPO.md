# Claude Code Proxy (ccproxy)

`ccproxy` is a high-performance, lightweight proxy server designed to allow the **Anthropic Claude Code CLI** to work seamlessly with any AI provider, including OpenAI, Google Gemini, and local models via Ollama.

It acts as a "translation layer," intercepting Anthropic-formatted API requests and converting them into the OpenAI-compatible format used by most other providers, then streaming the responses back in the format Claude expects.

## 🏗 Architecture & Design

The project is structured as a TypeScript-based Fastify server. Key components include:

- **CLI (`src/cli.ts`)**: The entry point. It manages persistent configuration in `~/.ccproxy/config.json`, handles command-line overrides, and can even launch the `claude` CLI with the correct environment variables automatically.
- **Server (`src/server.ts`)**: A Fastify instance that listens for Anthropic `/v1/messages` requests.
- **Translator (`src/translator.ts`)**: The core logic that maps Anthropic's message structure, tool definitions, and system prompts to the OpenAI Chat Completion schema.
- **Converter (`src/converter.ts`)**: Handles the reverse path—taking OpenAI's streaming chunks or non-streaming responses and re-packaging them into Anthropic Server-Sent Events (SSE).
- **Providers (`src/providers/`)**: Specialized handlers for different backends (OpenAI, Gemini, Ollama) that manage API-specific quirks (like Ollama's `parallel_tool_calls` or Gemini's `top_p` handling).

## 🔄 Request Flow

When you run `ccproxy`, the following flow occurs for every message sent by Claude:

1. **Interception**: Claude Code sends a POST request to `http://localhost:8082/v1/messages` (the proxy) instead of `api.anthropic.com`.
2. **Translation**: 
   - The Proxy identifies which model is requested (e.g., `claude-3-7-sonnet` vs `claude-3-5-haiku`).
   - It maps these to your configured **Big Model** or **Small Model**.
   - It converts the `messages` array, `tools`, and `tool_choice` into the OpenAI format.
3. **Forwarding**: The proxy forwards the translated request to your chosen provider (OpenAI, Gemini, or Ollama).
4. **Streaming Transformation**:
   - As the provider returns chunks of text or tool calls, the proxy transforms these on-the-fly.
   - It converts OpenAI `delta` chunks into Anthropic `message_start`, `content_block_delta`, and `message_delta` events.
5. **Delivery**: The translated stream is piped back to the Claude Code CLI.

## 📊 Logging Levels (`-v`)

The proxy provides detailed visibility into this flow via the `-v` flag:

- **Level 0 (Normal)**: Single-line status updates. Shows "processing..." while the request is active and updates with the final status code and latency.
- **Level 1 (Flow)**: Multi-line logs showing exactly when a request is received, which provider it's being sent to, and when the response is finalized.
- **Level 2 (Debug)**: Full JSON logging. Prints the entire incoming Anthropic prompt and every outgoing JSON chunk from the provider. Useful for debugging tool-use or model behavior.

## ⚙️ Configuration

Settings are persisted in `~/.ccproxy/config.json`. This includes:
- **Nested Providers**: Independent API keys and model settings for OpenAI, Gemini, and Ollama.
- **Model Mapping**: Definitions for what model should be used when Claude asks for a "large" (Sonnet/Opus) or "small" (Haiku) model.
- **Default Port**: Customizable listening port (default `8082`).

---

*This file provides a high-level overview. For implementation details, see the source files in `src/`.*
