#!/usr/bin/env node
import Fastify from "fastify";
import { config } from "./config.js";
import { translateRequest } from "./translator.js";
import { forwardToOpenAI, forwardToGemini, forwardToOllama } from "./providers/index.js";
import { logRequest, logVerbose, logRequestStart, logInfo } from "./logger.js";
import type { AnthropicRequest } from "./types.js";
import { randomBytes } from "node:crypto";

const fastify = Fastify({ logger: false });

function generateId() {
  return randomBytes(4).toString("hex");
}

fastify.post("/v1/messages", async (request, reply) => {
  const body = request.body as AnthropicRequest;
  const startTime = Date.now();
  const requestId = generateId();

  try {
    const { provider, model, translatedRequest } = translateRequest(body);

    logRequestStart(
      requestId,
      body.model,
      model,
      provider,
      body.messages?.length ?? 0,
      body.tools?.length ?? 0
    );

    logInfo(requestId, `Forwarding to ${provider} as ${model}`);

    if (config.verbose >= 2) {
      logVerbose(requestId, "PROMPT", body);
    }

    let response;
    if (provider === "openai") {
      response = await forwardToOpenAI(translatedRequest, model, reply, requestId);
    } else if (provider === "gemini") {
      response = await forwardToGemini(translatedRequest, model, reply, requestId);
    } else if (provider === "ollama") {
      response = await forwardToOllama(translatedRequest, model, reply, requestId);
    } else {
      reply.code(400).send({ error: `Unknown provider: ${provider}` });
      return;
    }

    if (config.verbose >= 2 && !body.stream) {
      logVerbose(requestId, "RESPONSE", response);
    }

    logInfo(requestId, "Request processed successfully");

    logRequest(
      requestId,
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
    console.error(`\n❌ Error processing request ${requestId}:`, err);
    logRequest(
      requestId,
      body.model,
      "error",
      "unknown",
      body.messages?.length ?? 0,
      body.tools?.length ?? 0,
      500,
      Date.now() - startTime
    );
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
    console.log(`   Verbose  : ${config.verbose}`);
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
