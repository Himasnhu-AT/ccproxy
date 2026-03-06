#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { spawn as sp } from 'node:child_process';
import { config, Provider } from './config.js';
import chalk from 'chalk';
import figlet from 'figlet';

const require = createRequire(import.meta.url);
const { version } = require('../package.json');

console.log(
  chalk.cyan(
    figlet.textSync('ccproxy', {
      font: 'Standard',
      horizontalLayout: 'default',
    }),
  ),
);
console.log(chalk.dim(`  v${version}\n`));
// IMP: Add npm update check here in the future (e.g. using update-notifier)

const args = process.argv.slice(2);
const command = args[0];

const options = {
  port: { type: 'string' as const, short: 'p' as const },
  provider: { type: 'string' as const },
  'big-model': { type: 'string' as const },
  'small-model': { type: 'string' as const },
  'ollama-base': { type: 'string' as const },
  'openai-key': { type: 'string' as const },
  'gemini-key': { type: 'string' as const },
  verbose: { type: 'string' as const, short: 'v' as const },
  help: { type: 'boolean' as const, short: 'h' as const },
};

const { values } = parseArgs({
  args: args,
  options,
  strict: false,
  allowPositionals: true,
});

import { checkAndUpdate } from './update-checker.js';
const { handled } = await checkAndUpdate();
if (handled) {
  process.exit(0);
}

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
  config                    Manage configuration (API keys, models, etc.) via arguments
  configure                 Interactive configuration setup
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
  } catch {
    return false;
  }
}

interface ConfigUpdates {
  port?: number;
  preferredProvider?: Provider;
  verbose?: number;
  providers?: Record<
    string,
    Partial<{ apiKey: string; apiBase: string; bigModel: string; smallModel: string }>
  >;
}

function getUpdatesFromArgs(): ConfigUpdates {
  const updates: ConfigUpdates = {};
  if (values.port) updates.port = parseInt(values.port as string, 10);
  if (values.provider) updates.preferredProvider = values.provider as Provider;

  let vLevel: number | undefined = undefined;

  const vVal = values.verbose;
  if (vVal !== undefined) {
    if (vVal === 'true') vLevel = 1;
    else if (vVal === '0' || vVal === '1' || vVal === '2') vLevel = parseInt(vVal, 10);
  }

  // Fallback: manual scan to handle shell flag mangling (e.g. -v without value)
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '-v' || arg === '--v' || arg === '-verbose' || arg === '--verbose') {
      const next = args[i + 1];
      if (next && (next === '0' || next === '1' || next === '2')) {
        vLevel = parseInt(next, 10);
      } else {
        vLevel = 1;
      }
    }
  }

  if (vLevel !== undefined) updates.verbose = vLevel;

  const providers: ConfigUpdates['providers'] = {};
  const targetProvider = (values.provider as Provider) ?? config.preferredProvider;

  if (
    values['big-model'] ||
    values['small-model'] ||
    values['ollama-base'] ||
    values['openai-key'] ||
    values['gemini-key']
  ) {
    providers[targetProvider] = {};
    const bigModel = values['big-model'];
    const smallModel = values['small-model'];
    const ollamaBase = values['ollama-base'];
    const openaiKey = values['openai-key'];
    const geminiKey = values['gemini-key'];
    if (typeof bigModel === 'string') providers[targetProvider].bigModel = bigModel;
    if (typeof smallModel === 'string') providers[targetProvider].smallModel = smallModel;
    if (typeof ollamaBase === 'string') providers[targetProvider].apiBase = ollamaBase;
    if (typeof openaiKey === 'string') providers[targetProvider].apiKey = openaiKey;
    if (typeof geminiKey === 'string') providers[targetProvider].apiKey = geminiKey;
    updates.providers = providers;
  }
  return updates;
}

if (command === 'config' || command === 'configure') {
  const updates = getUpdatesFromArgs();
  if (Object.keys(updates).length > 0) {
    config.save(updates);
    console.log('✅ Configuration updated.');
    process.exit(0);
  } else {
    // If no args are passed to `config` or `configure`, trigger interactive flow
    const { runConfigure } = await import('./configure.js');
    await runConfigure();
    process.exit(0);
  }
}

if (command === 'server') {
  const updates = getUpdatesFromArgs();
  if (Object.keys(updates).length > 0) {
    if (updates.preferredProvider) config.preferredProvider = updates.preferredProvider;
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

  await import('./server.js');
} else if (!command || command === 'claude') {
  const running = await isServerRunning(config.port);
  if (!running) {
    console.log(`\n❌ Proxy server is not running on port ${config.port}.`);
    console.log(`👉 Run 'ccproxy server' in another terminal first.\n`);
    process.exit(1);
  }

  console.log(`🚀 Connecting to ccproxy on port ${config.port}...`);
  try {
    const claude = sp('claude', {
      env: {
        ...process.env,
        ANTHROPIC_BASE_URL: `http://localhost:${config.port}`,
      },
      stdio: 'inherit',
      shell: true,
    });

    claude.on('exit', (code) => {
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
