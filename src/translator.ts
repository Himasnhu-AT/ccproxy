import { config } from './config.js';
import type {
  AnthropicRequest,
  AnthropicMessage,
  AnthropicContentBlock,
  AnthropicTool,
  OpenAIMessage,
  OpenAITool,
  OpenAIContentPart,
  OpenAIRequest,
  TranslatedRequest,
} from './types.js';

// Map Claude model names → big/small model based on provider
function resolveModel(claudeModel: string): {
  provider: 'openai' | 'gemini' | 'ollama';
  model: string;
} {
  const lc = claudeModel.toLowerCase();

  // If the user explicitly passes a known model name, use it directly
  if (config.isOpenAIModel(claudeModel)) return { provider: 'openai', model: claudeModel };
  if (config.isGeminiModel(claudeModel)) return { provider: 'gemini', model: claudeModel };
  if (config.isOllamaModel(claudeModel)) return { provider: 'ollama', model: claudeModel };

  // Map Claude haiku → small model, sonnet/opus → big model
  const isSmall = lc.includes('haiku');
  const targetModel = isSmall ? config.smallModel : config.bigModel;
  const provider = config.resolveProvider(targetModel);

  return { provider, model: targetModel };
}

function systemPromptToString(
  system?: string | Array<{ type: string; text: string }>,
): string | undefined {
  if (!system) return undefined;
  if (typeof system === 'string') return system;
  return system.map((b) => b.text).join('\n');
}

function contentBlocksToOpenAI(
  content: string | AnthropicContentBlock[],
): string | OpenAIContentPart[] | null {
  if (typeof content === 'string') return content;

  const parts: OpenAIContentPart[] = [];

  for (const block of content) {
    if (block.type === 'text') {
      parts.push({ type: 'text', text: block.text });
    } else if (block.type === 'image') {
      const src = block.source;
      const url =
        src.type === 'base64' ? `data:${src.media_type};base64,${src.data}` : (src.url ?? '');
      parts.push({ type: 'image_url', image_url: { url } });
    }
    // tool_use and tool_result handled separately below
  }

  return parts.length > 0 ? parts : null;
}

function translateMessages(messages: AnthropicMessage[]): OpenAIMessage[] {
  const result: OpenAIMessage[] = [];

  for (const msg of messages) {
    const content = msg.content;

    if (typeof content === 'string') {
      result.push({ role: msg.role, content });
      continue;
    }

    // Check if this assistant message contains tool_use blocks
    const toolUseBlocks = content.filter((b) => b.type === 'tool_use');
    const textBlocks = content.filter((b) => b.type === 'text');

    if (msg.role === 'assistant' && toolUseBlocks.length > 0) {
      const toolCalls = toolUseBlocks.map((b) => {
        if (b.type !== 'tool_use') throw new Error('unreachable');
        return {
          id: b.id,
          type: 'function' as const,
          function: {
            name: b.name,
            arguments: JSON.stringify(b.input),
          },
        };
      });

      const textContent =
        textBlocks.length > 0
          ? textBlocks.map((b) => (b.type === 'text' ? b.text : '')).join('')
          : null;

      result.push({ role: 'assistant', content: textContent, tool_calls: toolCalls });
      continue;
    }

    // Check for tool_result blocks (user role)
    const toolResultBlocks = content.filter((b) => b.type === 'tool_result');
    if (msg.role === 'user' && toolResultBlocks.length > 0) {
      for (const block of toolResultBlocks) {
        if (block.type !== 'tool_result') continue;
        const toolContent =
          typeof block.content === 'string'
            ? block.content
            : Array.isArray(block.content)
              ? block.content.map((b) => ('text' in b ? b.text : '')).join('')
              : '';
        result.push({
          role: 'tool',
          tool_call_id: block.tool_use_id,
          content: toolContent,
        });
      }

      // Any non-tool_result content goes as a separate user message
      const nonToolBlocks = content.filter((b) => b.type !== 'tool_result');
      if (nonToolBlocks.length > 0) {
        const parts = contentBlocksToOpenAI(nonToolBlocks as AnthropicContentBlock[]);
        if (parts) result.push({ role: 'user', content: parts });
      }
      continue;
    }

    // Regular user/assistant message
    const parts = contentBlocksToOpenAI(content);
    if (parts !== null) {
      result.push({ role: msg.role, content: parts });
    }
  }

  return result;
}

function translateTools(tools?: AnthropicTool[]): OpenAITool[] | undefined {
  if (!tools || tools.length === 0) return undefined;
  return tools.map((t) => ({
    type: 'function',
    function: {
      name: t.name,
      description: t.description,
      parameters: t.input_schema,
    },
  }));
}

function translateToolChoice(
  toolChoice?: AnthropicRequest['tool_choice'],
): OpenAIRequest['tool_choice'] | undefined {
  if (!toolChoice) return undefined;
  if (toolChoice.type === 'auto') return 'auto';
  if (toolChoice.type === 'any') return 'required';
  if (toolChoice.type === 'tool' && toolChoice.name) {
    return { type: 'function', function: { name: toolChoice.name } };
  }
  return undefined;
}

export function translateRequest(req: AnthropicRequest): TranslatedRequest {
  const { provider, model } = resolveModel(req.model);
  const systemContent = systemPromptToString(req.system);
  const messages = translateMessages(req.messages);

  if (systemContent) {
    messages.unshift({ role: 'system', content: systemContent });
  }

  const openAIReq: OpenAIRequest = {
    model,
    messages,
    max_tokens: req.max_tokens,
    temperature: req.temperature,
    top_p: req.top_p,
    stream: req.stream,
    tools: translateTools(req.tools),
    tool_choice: translateToolChoice(req.tool_choice),
    stop: req.stop_sequences,
  };

  // Remove undefined keys
  (Object.keys(openAIReq) as (keyof OpenAIRequest)[]).forEach((k) => {
    if (openAIReq[k] === undefined) delete openAIReq[k];
  });

  return { provider, model, translatedRequest: openAIReq };
}
