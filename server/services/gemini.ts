import { z } from 'zod';
import { AppError, ERROR_CODES } from '../errors';
import { logger } from '../logger';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MAX_ATTEMPTS = 3;
const BASE_BACKOFF_MS = 300;

const envelopeSchema = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({
          parts: z.array(z.object({ text: z.string().min(1) })),
        }),
      }),
    )
    .min(1),
});

export interface GeminiClient {
  generateJson(prompt: string): Promise<unknown>;
}

export interface GeminiOptions {
  readonly apiKey: string;
  readonly model: string;
  readonly timeoutMs: number;
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const stripCodeFence = (text: string): string =>
  text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(stripCodeFence(text));
  } catch {
    throw new AppError(ERROR_CODES.AI_INVALID_RESPONSE, 502, 'The AI response was not valid JSON.');
  }
};

const requestBody = (prompt: string): string =>
  JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 1200,
      responseMimeType: 'application/json',
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  });

async function callOnce(prompt: string, options: GeminiOptions): Promise<unknown> {
  const response = await fetch(
    `${API_BASE}/models/${encodeURIComponent(options.model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': options.apiKey },
      body: requestBody(prompt),
      signal: AbortSignal.timeout(options.timeoutMs),
    },
  );
  if (!response.ok) {
    throw new AppError(
      ERROR_CODES.AI_UNAVAILABLE,
      response.status === 429 ? 429 : 503,
      'The AI service did not respond successfully.',
    );
  }
  const json: unknown = await response.json();
  const envelope = envelopeSchema.safeParse(json);
  if (!envelope.success) {
    throw new AppError(ERROR_CODES.AI_INVALID_RESPONSE, 502, 'The AI response was empty.');
  }
  const text = envelope.data.candidates[0]?.content.parts[0]?.text ?? '';
  return parseJson(text);
}

const isRetryable = (error: unknown): boolean =>
  error instanceof AppError &&
  (error.code === ERROR_CODES.AI_UNAVAILABLE || error.code === ERROR_CODES.AI_INVALID_RESPONSE);

/** Creates a Gemini client, or null when no API key is configured. */
export function createGeminiClient(options: GeminiOptions): GeminiClient {
  return {
    async generateJson(prompt: string): Promise<unknown> {
      let lastError: unknown;
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        try {
          return await callOnce(prompt, options);
        } catch (error) {
          lastError = error;
          if (!isRetryable(error) || attempt === MAX_ATTEMPTS - 1) {
            break;
          }
          const backoff = BASE_BACKOFF_MS * 2 ** attempt;
          logger.warn('gemini.retry', { attempt: attempt + 1, backoffMs: backoff });
          await sleep(backoff);
        }
      }
      throw lastError instanceof AppError
        ? lastError
        : new AppError(ERROR_CODES.AI_UNAVAILABLE, 503, 'AI is offline right now.');
    },
  };
}
