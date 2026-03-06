export const STEPS = [
  {
    num: '01',
    title: 'Intercept',
    desc: 'Claude Code sends requests to the proxy instead of api.anthropic.com',
    icon: '⚡',
  },
  {
    num: '02',
    title: 'Translate',
    desc: 'Maps Anthropic messages, tools, and system prompts to OpenAI schema',
    icon: '🔄',
  },
  {
    num: '03',
    title: 'Forward',
    desc: 'Routes the translated request to your chosen provider',
    icon: '📡',
  },
  {
    num: '04',
    title: 'Stream',
    desc: 'Transforms provider SSE chunks into Anthropic format on-the-fly',
    icon: '⚡',
  },
  {
    num: '05',
    title: 'Deliver',
    desc: 'Pipes the response back to Claude Code — fully transparent',
    icon: '✅',
  },
];

export const PROVIDERS = [
  {
    name: 'OpenAI',
    color: '#10a37f',
    big: 'gpt-4.1',
    small: 'gpt-4.1-mini',
    desc: 'GPT-4.1 and GPT-4.1-mini with full streaming and tool use support.',
  },
  {
    name: 'Google Gemini',
    color: '#4285f4',
    big: 'gemini-2.5-pro',
    small: 'gemini-2.5-flash',
    desc: 'Gemini 2.5 Pro and Flash with automatic top_p handling.',
  },
  {
    name: 'Ollama',
    color: '#f5f5f7',
    big: 'llama3.3',
    small: 'llama3.2',
    desc: 'Run fully local models with complete privacy. No API key required.',
  },
];

export const CONFIG_ROWS = [
  { var: 'PREFERRED_PROVIDER', desc: 'openai | gemini | ollama', def: 'openai' },
  { var: 'OPENAI_API_KEY', desc: 'OpenAI API key', def: '—' },
  { var: 'GEMINI_API_KEY', desc: 'Google Gemini API key', def: '—' },
  { var: 'OLLAMA_API_BASE', desc: 'Ollama server URL', def: 'localhost:11434' },
  { var: 'BIG_MODEL', desc: 'Model for sonnet / opus requests', def: 'provider default' },
  { var: 'SMALL_MODEL', desc: 'Model for haiku requests', def: 'provider default' },
  { var: 'PORT', desc: 'Server port', def: '8082' },
];
