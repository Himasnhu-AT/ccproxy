const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const CYAN = "\x1b[36m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const MAGENTA = "\x1b[35m";
const BLUE = "\x1b[34m";
const RED = "\x1b[31m";

const PROVIDER_COLORS: Record<string, string> = {
  openai: GREEN,
  gemini: BLUE,
  ollama: MAGENTA,
};

export function logRequest(
  requestId: string,
  claudeModel: string,
  targetModel: string,
  provider: string,
  numMessages: number,
  numTools: number,
  statusCode: number,
  durationMs: number
) {
  const providerColor = PROVIDER_COLORS[provider] ?? CYAN;
  const status = statusCode >= 400 ? `${RED}${statusCode}${RESET}` : `${GREEN}${statusCode}${RESET}`;
  const duration = durationMs > 2000 ? `${YELLOW}${durationMs}ms${RESET}` : `${DIM}${durationMs}ms${RESET}`;

  console.log(
    `${DIM}[${new Date().toISOString()}]${RESET} ` +
    `${BOLD}${requestId}${RESET} ` +
    `${CYAN}${claudeModel}${RESET} ${DIM}→${RESET} ` +
    `${providerColor}${BOLD}${provider}/${targetModel}${RESET} ` +
    `${DIM}msgs:${numMessages} tools:${numTools}${RESET} ` +
    `${status} ${duration}`
  );
}

export function logVerbose(requestId: string, type: "PROMPT" | "RESPONSE", data: any) {
  const color = type === "PROMPT" ? YELLOW : GREEN;
  console.log(
    `${DIM}[${new Date().toISOString()}]${RESET} ` +
    `${BOLD}${requestId}${RESET} ` +
    `${color}${BOLD}[${type}]${RESET}`
  );
  console.log(`${DIM}${JSON.stringify(data, null, 2)}${RESET}\n`);
}
