#!/usr/bin/env node
import { parseArgs } from "node:util";
import { config, Provider } from "./config.js";

// CLI wrapper - allows: ccproxy [server|config] [--port 8082] [--provider openai]
import { execSync as exec, spawn as sp } from "node:child_process";
import chalk from "chalk";
import figlet from "figlet";

// TODO: show version, and if update is available
console.log(
  chalk.cyan(
    figlet.textSync("ccproxy", {
      font: "Standard",
      horizontalLayout: "default",
    }),
  ),
);

const args = process.argv.slice(2);
const command = args[0];

// Define options for parseArgs
const options: any = {
  port: { type: "string", short: "p" },
  provider: { type: "string" },
  "big-model": { type: "string" },
  "small-model": { type: "string" },
  "ollama-base": { type: "string" },
  "openai-key": { type: "string" },
  "gemini-key": { type: "string" },
  verbose: { type: "string", short: "v" },
  help: { type: "boolean", short: "h" },
};

const { values } = parseArgs({
  args: args,
  options,
  strict: false,
  allowPositionals: true,
});

if (values.help) {
  printHelp();
  process.exit(0);
}

function printHelp() {
  console.log(`
ccproxy - Use Claude Code with any AI provider

USAGE
  ccproxy [command] [options]

COMMANDS
  server                    Start the proxy server
  config                    Manage configuration (API keys, models, etc.)
  (default)                 Check if server is running, then start 'claude'

OPTIONS
  -p, --port <port>         Port to listen on (default: 8082)
  --provider <name>         Preferred provider: openai | gemini | ollama
  --big-model <model>       Model for sonnet/large requests
  --small-model <model>     Model for haiku/small requests
  --ollama-base <url>       Ollama base URL
  --openai-key <key>        OpenAI API key
  --gemini-key <key>        Gemini API key
  -v, --verbose <0|1|2>     Logging level: 0=normal, 1=flow, 2=full JSON
  -h, --help                Show this help

EXAMPLES
  # Set configuration
  ccproxy config --provider gemini --gemini-key AIza...

  # Start the server with flow logging
  ccproxy server -v 1

  # Start Claude (after starting server)
  ccproxy
`);
}

async function isServerRunning(port: number): Promise<boolean> {
  try {
    const res = await fetch(`http://localhost:${port}/health`);
    return res.ok;
  } catch (e) {
    return false;
  }
}

function getUpdatesFromArgs() {
  const updates: any = {};
  if (values.port) updates.port = parseInt(values.port as string, 10);
  if (values.provider) updates.preferredProvider = values.provider as Provider;

  // Manual scan for verbose to be extremely robust against pnpm/shell flag mangling
  let vLevel: number | undefined = undefined;

  // 1. Check parseArgs values
  const vVal = values.verbose ?? (values as any).v ?? (values as any).verbose;
  if (vVal !== undefined) {
    if (vVal === "true") vLevel = 1;
    else if (vVal === "0" || vVal === "1" || vVal === "2")
      vLevel = parseInt(vVal, 10);
  }

  // 2. Manual scan for -v, --v, -verbose, --verbose
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (
      arg === "-v" ||
      arg === "--v" ||
      arg === "-verbose" ||
      arg === "--verbose"
    ) {
      const next = args[i + 1];
      if (next && (next === "0" || next === "1" || next === "2")) {
        vLevel = parseInt(next, 10);
      } else {
        vLevel = 1; // default if flag exists but no level
      }
    }
  }

  if (vLevel !== undefined) updates.verbose = vLevel;

  const providers: any = {};
  const targetProvider =
    (values.provider as Provider) ?? config.preferredProvider;

  if (
    values["big-model"] ||
    values["small-model"] ||
    values["ollama-base"] ||
    values["openai-key"] ||
    values["gemini-key"]
  ) {
    providers[targetProvider] = {};
    if (values["big-model"])
      providers[targetProvider].bigModel = values["big-model"];
    if (values["small-model"])
      providers[targetProvider].smallModel = values["small-model"];
    if (values["ollama-base"])
      providers[targetProvider].apiBase = values["ollama-base"];
    if (values["openai-key"])
      providers[targetProvider].apiKey = values["openai-key"];
    if (values["gemini-key"])
      providers[targetProvider].apiKey = values["gemini-key"];
    updates.providers = providers;
  }
  return updates;
}

if (command === "config") {
  const updates = getUpdatesFromArgs();
  if (Object.keys(updates).length > 0) {
    config.save(updates);
    console.log("✅ Configuration updated.");
  } else {
    console.log("Current Configuration:");
    console.log(JSON.stringify(config.summary(), null, 2));
  }
  process.exit(0);
}

if (command === "server") {
  const updates = getUpdatesFromArgs();
  if (Object.keys(updates).length > 0) {
    if (updates.preferredProvider)
      config.preferredProvider = updates.preferredProvider;
    if (updates.port) config.port = updates.port;
    if (updates.verbose !== undefined) config.verbose = updates.verbose;
    if (updates.providers) {
      for (const p in updates.providers) {
        const prov = p as Provider;
        config.providers[prov] = {
          ...config.providers[prov],
          ...updates.providers[p],
        };
      }
    }
  }

  await import("./server.js");
} else if (!command || command === "claude") {
  const running = await isServerRunning(config.port);
  if (!running) {
    console.log(`\n❌ Proxy server is not running on port ${config.port}.`);
    console.log(`👉 Run 'ccproxy server' in another terminal first.\n`);
    process.exit(1);
  }

  console.log(`🚀 Connecting to ccproxy on port ${config.port}...`);
  try {
    const claude = sp("claude", {
      env: {
        ...process.env,
        ANTHROPIC_BASE_URL: `http://localhost:${config.port}`,
      },
      stdio: "inherit",
      shell: true,
    });

    claude.on("exit", (code) => {
      process.exit(code ?? 0);
    });
  } catch (e) {
    console.error("Failed to start 'claude' CLI. Is it installed?");
    process.exit(1);
  }
} else {
  console.log(`Unknown command: ${command}`);
  printHelp();
  process.exit(1);
}
