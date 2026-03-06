import OpenAI from 'openai';
import { config } from '../config.js';
import { convertNonStreaming, convertStream } from '../converter.js';
import type { OpenAIRequest } from '../types.js';
import type { FastifyReply } from 'fastify';
import { logVerbose } from '../logger.js';

let client: OpenAI | null = null;

function getClient() {
  if (!client) {
    client = new OpenAI({
      apiKey: 'ollama', // Ollama doesn't require a real key
      baseURL: `${config.ollamaApiBase}/v1`,
    });
  }
  return client;
}

export async function forwardToOllama(
  req: OpenAIRequest,
  model: string,
  reply: FastifyReply,
  requestId?: string,
) {
  const client = getClient();

  const cleanReq = { ...req };
  // IMP: Ollama doesn't support parallel_tool_calls — consider adding this to OpenAIRequest type instead of any-cast
  delete (cleanReq as any).parallel_tool_calls;

  if (cleanReq.stream) {
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');

    const stream = (await client.chat.completions.create({
      ...cleanReq,
      stream: true,
    } as any)) as any;

    async function* lines() {
      for await (const chunk of stream) {
        if (config.verbose >= 2 && requestId) {
          logVerbose(requestId, 'RESPONSE', chunk);
        }
        yield `data: ${JSON.stringify(chunk)}\n`;
      }
      yield 'data: [DONE]\n';
    }

    const msgId = `msg_${Date.now()}`;
    for await (const sseEvent of convertStream(lines(), model, msgId)) {
      reply.raw.write(sseEvent);
    }
    reply.raw.end();
    return reply;
  }

  const response = await client.chat.completions.create({ ...cleanReq, stream: false } as any);
  return convertNonStreaming(response, model);
}
