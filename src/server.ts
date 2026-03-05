#!/usr/bin/env node
import Fastify from "fastify";
import { config } from "./config.js";
import { translateRequest } from "./translator.js";
import { forwardToOpenAI, forwardToGemini, forwardToOllama } from "./providers/index.js";
import { logRequest } from "./logger.js";
import type { AnthropicRequest } from "./types.js";

const fastify = Fastify({ logger: false });

fastify.post("/v1/messages", async (request, reply) => {
  const body = request.body as AnthropicRequest;
  const startTime = Date.now();

  try {
    const { provider, model, translatedRequest } = translateRequest(body);

    let response;
    if (provider === "openai") {
      response = await forwardToOpenAI(translatedRequest, model, reply);
    } else if (provider === "gemini") {
      response = await forwardToGemini(translatedRequest, model, reply);
    } else if (provider === "ollama") {
      response = await forwardToOllama(translatedRequest, model, reply);
    } else {
      reply.code(400).send({ error: `Unknown provider: ${provider}` });
      return;
    }

    logRequest(
      body.model,
      model,
      provider,
      body.messages?.length ?? 0,
      body.tools?.length ?? 0,
      reply.statusCode,
      Date.now() - startTime
    );

    return response;
  } catch (err: any) {
    fastify.log.error(err);
    reply.code(500).send({
      type: "error",
      error: { type: "server_error", message: err?.message ?? "Internal server error" },
    });
  }
});

fastify.get("/health", async () => ({ status: "ok", config: config.summary() }));

const start = async () => {
  try {
    await fastify.listen({ port: config.port, host: "0.0.0.0" });
    console.log(`\n🚀 claude-code-proxy running on http://localhost:${config.port}`);
    console.log(`   Provider : ${config.preferredProvider}`);
    console.log(`   Big model: ${config.bigModel}`);
    console.log(`   Small mdl: ${config.smallModel}`);
    if (config.preferredProvider === "ollama") {
      console.log(`   Ollama   : ${config.ollamaApiBase}`);
    }
    console.log(`\n   Use with: ANTHROPIC_BASE_URL=http://localhost:${config.port} claude\n`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
