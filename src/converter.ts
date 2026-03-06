export function convertNonStreaming(openAIResponse: Record<string, any>, claudeModel: string) {
  const choice = openAIResponse.choices?.[0];
  if (!choice) throw new Error('No choices in response');

  const msg = choice.message;
  const content: Array<{
    type: string;
    text?: string;
    id?: string;
    name?: string;
    input?: Record<string, unknown>;
  }> = [];

  if (msg.content) {
    content.push({ type: 'text', text: msg.content });
  }

  if (msg.tool_calls?.length) {
    for (const tc of msg.tool_calls) {
      let parsedInput: Record<string, unknown> = {};
      try {
        parsedInput = JSON.parse(tc.function.arguments || '{}');
      } catch {
        // IMP: Provider returned malformed tool-call JSON, falling back to empty input
        parsedInput = {};
      }
      content.push({
        type: 'tool_use',
        id: tc.id,
        name: tc.function.name,
        input: parsedInput,
      });
    }
  }

  const stopReason = mapStopReason(choice.finish_reason);
  const usage = openAIResponse.usage;

  return {
    id: openAIResponse.id ?? `msg_${Date.now()}`,
    type: 'message',
    role: 'assistant',
    content,
    model: claudeModel,
    stop_reason: stopReason,
    stop_sequence: null,
    usage: {
      input_tokens: usage?.prompt_tokens ?? 0,
      output_tokens: usage?.completion_tokens ?? 0,
    },
  };
}

function mapStopReason(finishReason: string | null | undefined): string {
  switch (finishReason) {
    case 'stop':
      return 'end_turn';
    case 'length':
      return 'max_tokens';
    case 'tool_calls':
      return 'tool_use';
    case 'content_filter':
      return 'end_turn';
    default:
      return 'end_turn';
  }
}

// ─── Streaming ────────────────────────────────────────────────────────────────

export async function* convertStream(
  stream: AsyncIterable<string>,
  claudeModel: string,
  msgId: string,
): AsyncGenerator<string> {
  const id = msgId || `msg_${Date.now()}`;

  // message_start
  yield `event: message_start\ndata: ${JSON.stringify({
    type: 'message_start',
    message: {
      id,
      type: 'message',
      role: 'assistant',
      content: [],
      model: claudeModel,
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: 0, output_tokens: 0 },
    },
  })}\n\n`;

  let blockIndex = 0;
  let currentBlockType: 'text' | 'tool_use' | null = null;
  let toolCallAccumulators: Record<number, { id: string; name: string; args: string }> = {};
  let inputTokens = 0;
  let outputTokens = 0;

  for await (const line of stream) {
    if (!line.startsWith('data: ')) continue;
    const data = line.slice(6).trim();
    if (data === '[DONE]') break;

    let chunk: any;
    try {
      chunk = JSON.parse(data);
    } catch {
      continue;
    }

    const choice = chunk.choices?.[0];
    if (!choice) continue;

    const delta = choice.delta;

    // Track usage if present
    if (chunk.usage) {
      inputTokens = chunk.usage.prompt_tokens ?? inputTokens;
      outputTokens = chunk.usage.completion_tokens ?? outputTokens;
    }

    // Text delta
    if (delta?.content !== undefined && delta.content !== null) {
      if (currentBlockType !== 'text') {
        if (currentBlockType !== null) {
          yield `event: content_block_stop\ndata: ${JSON.stringify({ type: 'content_block_stop', index: blockIndex })}\n\n`;
          blockIndex++;
        }
        currentBlockType = 'text';
        yield `event: content_block_start\ndata: ${JSON.stringify({
          type: 'content_block_start',
          index: blockIndex,
          content_block: { type: 'text', text: '' },
        })}\n\n`;
      }

      yield `event: content_block_delta\ndata: ${JSON.stringify({
        type: 'content_block_delta',
        index: blockIndex,
        delta: { type: 'text_delta', text: delta.content },
      })}\n\n`;
    }

    // Tool call deltas
    if (delta?.tool_calls?.length) {
      for (const tc of delta.tool_calls) {
        const tcIdx: number = tc.index ?? 0;

        if (!toolCallAccumulators[tcIdx]) {
          // New tool call block
          if (currentBlockType !== null) {
            yield `event: content_block_stop\ndata: ${JSON.stringify({ type: 'content_block_stop', index: blockIndex })}\n\n`;
            blockIndex++;
          }
          toolCallAccumulators[tcIdx] = {
            id: tc.id ?? '',
            name: tc.function?.name ?? '',
            args: '',
          };
          currentBlockType = 'tool_use';

          yield `event: content_block_start\ndata: ${JSON.stringify({
            type: 'content_block_start',
            index: blockIndex,
            content_block: { type: 'tool_use', id: tc.id, name: tc.function?.name, input: {} },
          })}\n\n`;
        }

        if (tc.function?.arguments) {
          toolCallAccumulators[tcIdx].args += tc.function.arguments;
          yield `event: content_block_delta\ndata: ${JSON.stringify({
            type: 'content_block_delta',
            index: blockIndex,
            delta: { type: 'input_json_delta', partial_json: tc.function.arguments },
          })}\n\n`;
        }
      }
    }

    // Finish
    if (choice.finish_reason) {
      if (currentBlockType !== null) {
        yield `event: content_block_stop\ndata: ${JSON.stringify({ type: 'content_block_stop', index: blockIndex })}\n\n`;
      }

      yield `event: message_delta\ndata: ${JSON.stringify({
        type: 'message_delta',
        delta: { stop_reason: mapStopReason(choice.finish_reason), stop_sequence: null },
        usage: { output_tokens: outputTokens },
      })}\n\n`;

      yield `event: message_stop\ndata: ${JSON.stringify({ type: 'message_stop' })}\n\n`;
    }
  }
}
