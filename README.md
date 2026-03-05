# claude-code-proxy

> Use Claude Code with **any** AI provider: OpenAI, Gemini, or Ollama.

A TypeScript rewrite of [1rgs/claude-code-proxy](https://github.com/1rgs/claude-code-proxy) with full support for OpenAI, Google Gemini, and local Ollama models — no LiteLLM dependency, just a fast native proxy.

## Quick start

```bash
# Install globally
npm install -g claude-code-proxy

# Run with OpenAI
OPENAI_API_KEY=sk-... claude-code-proxy

# Run with Gemini
GEMINI_API_KEY=AIza... claude-code-proxy --provider gemini

# Run with local Ollama
claude-code-proxy --provider ollama --big-model llama3.3 --small-model llama3.2

# Connect Claude Code
ANTHROPIC_BASE_URL=http://localhost:8082 claude
```

## Installation

```bash
npm install -g claude-code-proxy
# or
npx claude-code-proxy
```

## Configuration

Copy `.env.example` to `.env` and fill in your keys:

| Variable | Description | Default |
|---|---|---|
| `PREFERRED_PROVIDER` | `openai` \| `gemini` \| `ollama` | `openai` |
| `OPENAI_API_KEY` | OpenAI API key | — |
| `GEMINI_API_KEY` | Google Gemini API key | — |
| `OLLAMA_API_BASE` | Ollama server URL | `http://localhost:11434` |
| `BIG_MODEL` | Model for `sonnet` requests | provider default |
| `SMALL_MODEL` | Model for `haiku` requests | provider default |
| `PORT` | Server port | `8082` |

### Provider defaults

| Provider | BIG_MODEL | SMALL_MODEL |
|---|---|---|
| `openai` | `gpt-4.1` | `gpt-4.1-mini` |
| `gemini` | `gemini-2.5-pro` | `gemini-2.5-flash` |
| `ollama` | `llama3.3` | `llama3.2` |

## CLI flags

```
claude-code-proxy [options]

-p, --port <port>        Port (default: 8082)
--provider <name>        openai | gemini | ollama
--big-model <model>      Model for large requests
--small-model <model>    Model for small requests
--ollama-base <url>      Ollama base URL
-h, --help               Help
```

## Model mapping

Claude Code sends requests using Claude model names. The proxy maps them:

- `*haiku*` → `SMALL_MODEL`
- `*sonnet*` / `*opus*` → `BIG_MODEL`
- Explicit model names (e.g. `gpt-4o`, `gemini-2.5-pro`) → routed directly

## How it works

1. Receives Anthropic API format requests from Claude Code
2. Translates to OpenAI-compatible format (all three providers support it)
3. Forwards to chosen backend
4. Converts response back to Anthropic format
5. Returns to Claude Code — fully transparent

Handles both streaming and non-streaming, tool use, vision, and multi-turn conversations.

## Development

```bash
git clone https://github.com/your-username/claude-code-proxy
cd claude-code-proxy
npm install
cp .env.example .env  # fill in keys
npm run dev
```

## License

MIT
