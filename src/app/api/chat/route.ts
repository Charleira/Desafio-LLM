import { NextResponse } from "next/server";
import { z } from "zod";
import { buildPokemonPrompt } from "@/lib/openrouter/prompts";
import { callOpenRouter } from "@/lib/openrouter/client";
import {
  OpenRouterConfigError,
  OpenRouterError,
} from "@/lib/openrouter/error";
import { checkRateLimit } from "@/lib/openrouter/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const StatsSchema = z.object({
  hp: z.number(),
  attack: z.number(),
  defense: z.number(),
  specialAttack: z.number(),
  specialDefense: z.number(),
  speed: z.number(),
});

const ChatRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "A pergunta precisa ter ao menos 3 caracteres")
    .max(500, "A pergunta nao pode passar de 500 caracteres"),
  pokemon: z.object({
    name: z.string().min(1),
    types: z.array(z.string()).min(1).max(2),
    abilities: z.array(z.string()).max(6),
    stats: StatsSchema,
    height: z.number().nonnegative(),
    weight: z.number().nonnegative(),
  }),
});

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0];
    if (first) return first.trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "anonymous";
}

export async function POST(request: Request): Promise<NextResponse> {
  // 1. Parse body safely
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisicao invalido (JSON malformado)" },
      { status: 400 },
    );
  }

  // 2. Validate shape
  const parsed = ChatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dados invalidos",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  // 3. Rate limit per client IP
  const ip = getClientIp(request);
  const rate = checkRateLimit(`chat:${ip}`, { limit: 10, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Muitas perguntas em pouco tempo. Tente novamente em alguns segundos.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
        },
      },
    );
  }

  // 4. Build prompt and call OpenRouter
  const { system, user } = buildPokemonPrompt(parsed.data);

  try {
    const answer = await callOpenRouter({ system, user });
    return NextResponse.json({ answer });
  } catch (error) {
    if (error instanceof OpenRouterConfigError) {
      return NextResponse.json(
        { error: "Servico de IA nao configurado no servidor" },
        { status: 500 },
      );
    }
    if (error instanceof OpenRouterError) {
      return NextResponse.json(
        { error: "Falha ao consultar o modelo de IA. Tente novamente." },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Erro inesperado ao processar a pergunta" },
      { status: 500 },
    );
  }
}
