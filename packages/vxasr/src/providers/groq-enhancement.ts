import Groq from "groq-sdk";
import type { ASRCreateSessionOptions, ASRProvider, ASRSession } from "../asr.ts";
import { proxyAgentFor } from "../proxy.ts";

const GROQ_INPUT_PRICE_PER_TOKEN = 0.15e-6;
const GROQ_OUTPUT_PRICE_PER_TOKEN = 0.6e-6;

export interface GroqEnhancementConfig {
  apiKey?: string;
  model?: string;
}

const PROMPT = (raw: string) =>
  `Format the following transcription given in <vx-raw-transcription></vx-raw-transcription> tags. ` +
  `Remove disfluencies like "um", "uh", "er", "ah", etc., unless they are important for meaning. ` +
  `Add new lines to separate paragraphs or speakers where appropriate. ` +
  `Use numbered lists as appropriate (if the speech explicitly indicates them). ` +
  `Output plain text only, not Markdown, and do not use double asterisks for emphasis.\n\n` +
  `<vx-raw-transcription>\n${raw}\n</vx-raw-transcription>\n\n` +
  `Present the result in <vx-transcription></vx-transcription> tags.`;

// Extract content inside <vx-transcription> from a partial or complete streamed string.
// Returns null if the opening tag hasn't arrived yet.
function extractTagContent(text: string): string | null {
  const open = "<vx-transcription>";
  const close = "</vx-transcription>";
  const start = text.indexOf(open);
  if (start === -1) return null;
  const contentStart = start + open.length;
  const end = text.indexOf(close, contentStart);
  return end === -1 ? text.slice(contentStart) : text.slice(contentStart, end);
}

export function withGroqEnhancement(
  provider: ASRProvider,
  config: GroqEnhancementConfig = {},
): ASRProvider {
  const groq = new Groq({
    apiKey: config.apiKey,
    httpAgent: proxyAgentFor("https://api.groq.com"),
  });

  return {
    createSession(callbacks: ASRCreateSessionOptions): ASRSession {
      // Queue ensures multiple finals are processed in order
      let queue = Promise.resolve();

      async function enhance(rawText: string) {
        // Immediately show raw text while Groq processes
        callbacks.onPartial?.(rawText);

        const model = config.model ?? "openai/gpt-oss-120b";
        const stream = (await (groq.chat.completions.create as Function)({
          model,
          messages: [{ role: "user", content: PROMPT(rawText) }],
          temperature: 1,
          max_completion_tokens: 8192,
          reasoning_effort: "medium",
          stream: true,
          stream_options: { include_usage: true },
        })) as AsyncIterable<{
          choices: { delta: { content?: string } }[];
          usage?: { prompt_tokens: number; completion_tokens: number };
        }>;

        let accumulated = "";
        let usage: { prompt_tokens: number; completion_tokens: number } | undefined;
        for await (const chunk of stream) {
          accumulated += chunk.choices[0]?.delta?.content ?? "";
          if (chunk.usage) usage = chunk.usage;
          const content = extractTagContent(accumulated);
          if (content !== null) callbacks.onPartial?.(content.trim());
        }

        if (usage) {
          callbacks.onUsage?.([
            {
              sku: `groq:${model}:input-tokens`,
              unitPrice: GROQ_INPUT_PRICE_PER_TOKEN,
              quantity: usage.prompt_tokens,
            },
            {
              sku: `groq:${model}:output-tokens`,
              unitPrice: GROQ_OUTPUT_PRICE_PER_TOKEN,
              quantity: usage.completion_tokens,
            },
          ]);
        }

        const final = (extractTagContent(accumulated) ?? rawText).trim();
        callbacks.onFinal?.(final);
      }

      const session = provider.createSession({
        onPartial: callbacks.onPartial,
        onFinal(text) {
          queue = queue.then(() => enhance(text)).catch((err) => callbacks.onError?.(err));
        },
        onEnd() {
          // Wait for all enhancements to finish before signalling end
          void queue.finally(() => callbacks.onEnd?.());
        },
        onError: callbacks.onError,
        onUsage: callbacks.onUsage,
      });

      return session;
    },
  };
}
