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
      apiKey: config.geminiApiKey,
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    });
  }
  return client;
}

export async function forwardToGemini(
  req: OpenAIRequest,
  model: string,
  reply: FastifyReply,
  requestId?: string,
) {
  const client = getClient();

  // Gemini doesn't support top_p in the same way, strip it if 1
  const cleanReq = { ...req };
  if (cleanReq.top_p === 1) delete cleanReq.top_p;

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
