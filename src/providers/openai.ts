import OpenAI from 'openai';
import { config } from '../config.js';
import { convertNonStreaming, convertStream } from '../converter.js';
import type { OpenAIRequest } from '../types.js';
import type { FastifyReply } from 'fastify';
import { logVerbose } from '../logger.js';

let client: OpenAI | null = null;

function getClient() {
  if (!client) {
    client = new OpenAI({ apiKey: config.openaiApiKey });
  }
  return client;
}

export async function forwardToOpenAI(
  req: OpenAIRequest,
  model: string,
  reply: FastifyReply,
  requestId?: string,
) {
  const client = getClient();

  if (req.stream) {
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');

    const stream = (await client.chat.completions.create({ ...req, stream: true } as any)) as any;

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

  const response = await client.chat.completions.create({ ...req, stream: false } as any);
  return convertNonStreaming(response, model);
}
