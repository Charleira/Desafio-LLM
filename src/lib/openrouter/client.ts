import { OpenRouterConfigError, OpenRouterError } from "./error";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

/**
 * Free models tried in order. If one returns 429 (rate-limited),
 * 404 (deprecated), 502/503 (provider error) or times out, we fall
 * back to the next model automatically.
 *
 * Free models on OpenRouter share a global daily quota per provider
 * and are frequently rate-limited. Having a fallback chain makes the
 * chat far more resilient: typical success rate jumps from ~50% to ~95%.
 *
 * Models were chosen based on:
 *  - confirmed availability for this account
 *  - quality in Brazilian Portuguese
 *  - reasonable response time and stability
 */
const MODEL_FALLBACK_CHAIN = [
  "google/gemma-4-26b-a4b-it:free",
  "qwen/qwen3-coder:free",
  "openai/gpt-oss-20b:free",
  "meta-llama/llama-3.3-70b-instruct:free",
];

const REQUEST_TIMEOUT_MS = 25_000;

export interface CallOpenRouterParams {
  system: string;
  user: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

const RETRYABLE_STATUSES = new Set([404, 408, 429, 500, 502, 503, 504]);

/**
 * Sends a chat completion request to OpenRouter and returns the answer text.
 *
 * The API key is read from process.env.OPENROUTER_API_KEY and must never
 * be exposed to the client. This function is server-only.
 */
export async function callOpenRouter(params: CallOpenRouterParams): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new OpenRouterConfigError(
      "OPENROUTER_API_KEY is not set in the server environment",
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const models = params.model ? [params.model] : MODEL_FALLBACK_CHAIN;

  let lastError: OpenRouterError | null = null;

  for (const model of models) {
    try {
      return await callSingleModel({
        apiKey,
        appUrl,
        model,
        system: params.system,
        user: params.user,
        temperature: params.temperature ?? 0.7,
        maxTokens: params.maxTokens ?? 900,
      });
    } catch (error) {
      if (
        error instanceof OpenRouterError &&
        RETRYABLE_STATUSES.has(error.status)
      ) {
        console.warn(
          `[OpenRouter] Model "${model}" failed with ${error.status}, trying next fallback`,
        );
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  throw (
    lastError ??
    new OpenRouterError("All fallback models failed", 502)
  );
}

interface SingleModelParams {
  apiKey: string;
  appUrl: string;
  model: string;
  system: string;
  user: string;
  temperature: number;
  maxTokens: number;
}

async function callSingleModel(p: SingleModelParams): Promise<string> {
  const body = {
    model: p.model,
    temperature: p.temperature,
    max_tokens: p.maxTokens,
    messages: [
      { role: "system", content: p.system },
      { role: "user", content: p.user },
    ],
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${p.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": p.appUrl,
        "X-Title": "Pokedex Levva",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (cause) {
    const isAbort =
      cause instanceof Error && cause.name === "AbortError";
    throw new OpenRouterError(
      isAbort
        ? `Timeout after ${REQUEST_TIMEOUT_MS}ms while calling ${p.model}`
        : `Network error while calling ${p.model}: ${(cause as Error).message}`,
      isAbort ? 408 : 502,
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new OpenRouterError(
      `OpenRouter responded with HTTP ${response.status}: ${errorText.slice(0, 200)}`,
      response.status,
    );
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new OpenRouterError(
      `Model ${p.model} returned an empty completion`,
      502,
    );
  }

  return content;
}
