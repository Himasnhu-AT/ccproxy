import { config } from './config.js';

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const MAGENTA = '\x1b[35m';
const BLUE = '\x1b[34m';
const RED = '\x1b[31m';

const PROVIDER_COLORS: Record<string, string> = {
  openai: GREEN,
  gemini: BLUE,
  ollama: MAGENTA,
};

function getLogLine(
  requestId: string,
  claudeModel: string,
  targetModel: string,
  provider: string,
  numMessages: number,
  numTools: number,
  statusCode?: number,
  durationMs?: number,
) {
  const providerColor = PROVIDER_COLORS[provider] ?? CYAN;
  const statusStr =
    statusCode === undefined
      ? `${YELLOW}processing...${RESET}`
      : statusCode >= 400
        ? `${RED}${statusCode}${RESET}`
        : `${GREEN}${statusCode}${RESET}`;

  const durationStr =
    durationMs === undefined
      ? ''
      : durationMs > 2000
        ? `${YELLOW}${durationMs}ms${RESET}`
        : `${DIM}${durationMs}ms${RESET}`;

  return (
    `${DIM}[${new Date().toISOString()}]${RESET} ` +
    `${BOLD}${requestId}${RESET} ` +
    `${CYAN}${claudeModel}${RESET} ${DIM}→${RESET} ` +
    `${providerColor}${BOLD}${provider}/${targetModel}${RESET} ` +
    `${DIM}msgs:${numMessages} tools:${numTools}${RESET} ` +
    `${statusStr} ${durationStr}`
  );
}

export function logRequestStart(
  requestId: string,
  claudeModel: string,
  targetModel: string,
  provider: string,
  numMessages: number,
  numTools: number,
) {
  if (config.verbose > 0) {
    console.log(
      `${DIM}[${new Date().toISOString()}]${RESET} ` +
        `${BOLD}${requestId}${RESET} ` +
        `${YELLOW}${BOLD}[REQUEST RECEIVED]${RESET} ` +
        `${CYAN}${claudeModel}${RESET} → ${BOLD}${provider}/${targetModel}${RESET}`,
    );
    return;
  }
  process.stdout.write(
    getLogLine(requestId, claudeModel, targetModel, provider, numMessages, numTools) + '\r',
  );
}

export function logRequest(
  requestId: string,
  claudeModel: string,
  targetModel: string,
  provider: string,
  numMessages: number,
  numTools: number,
  statusCode: number,
  durationMs: number,
) {
  const line = getLogLine(
    requestId,
    claudeModel,
    targetModel,
    provider,
    numMessages,
    numTools,
    statusCode,
    durationMs,
  );
  if (config.verbose > 0) {
    console.log(
      `${DIM}[${new Date().toISOString()}]${RESET} ` +
        `${BOLD}${requestId}${RESET} ` +
        `${GREEN}${BOLD}[RESPONSE COMPLETE]${RESET} ` +
        `${statusCode} in ${durationMs}ms`,
    );
    // Also print the standard line for consistency
    console.log(line);
  } else {
    // Clear line and write final
    process.stdout.write('\x1b[2K\r' + line + '\n');
  }
}

export function logVerbose(requestId: string, type: 'PROMPT' | 'RESPONSE', data: any) {
  // Only log JSON if verbose level is 2
  if (config.verbose < 2) return;

  const color = type === 'PROMPT' ? YELLOW : GREEN;
  console.log(
    `${DIM}[${new Date().toISOString()}]${RESET} ` +
      `${BOLD}${requestId}${RESET} ` +
      `${color}${BOLD}[${type} JSON]${RESET}`,
  );
  console.log(`${DIM}${JSON.stringify(data, null, 2)}${RESET}\n`);
}

export function logInfo(requestId: string, message: string) {
  if (config.verbose > 0) {
    console.log(
      `${DIM}[${new Date().toISOString()}]${RESET} ` +
        `${BOLD}${requestId}${RESET} ` +
        `${BLUE}${BOLD}[INFO]${RESET} ${message}`,
    );
  }
}
