import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/chat/route";
import { resetRateLimit } from "@/lib/openrouter/rate-limit";

const validPokemon = {
  name: "pikachu",
  types: ["electric"],
  abilities: ["static"],
  stats: {
    hp: 35,
    attack: 55,
    defense: 40,
    specialAttack: 50,
    specialDefense: 50,
    speed: 90,
  },
  height: 4,
  weight: 60,
};

function buildRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "127.0.0.1",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

function buildSuccessResponse(content = "ok"): Response {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }] }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  resetRateLimit();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  process.env.OPENROUTER_API_KEY = "test-key";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/chat", () => {
  it("returns 400 when body is not valid JSON", async () => {
    const request = new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json",
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns 400 when question is too short", async () => {
    const request = buildRequest({ question: "oi", pokemon: validPokemon });
    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns 400 when pokemon shape is invalid", async () => {
    const request = buildRequest({
      question: "Quais as fraquezas?",
      pokemon: { name: "pikachu" },
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("returns 200 with answer on success", async () => {
    fetchMock.mockResolvedValueOnce(
      buildSuccessResponse("Pikachu e fraco contra terra."),
    );

    const request = buildRequest({
      question: "Quais as fraquezas do Pikachu?",
      pokemon: validPokemon,
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const data = (await response.json()) as { answer: string };
    expect(data.answer).toContain("Pikachu");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("returns 502 when OpenRouter responds with error", async () => {
    fetchMock.mockResolvedValueOnce(new Response("upstream down", { status: 500 }));

    const request = buildRequest({
      question: "Quais as fraquezas do Pikachu?",
      pokemon: validPokemon,
    });

    const response = await POST(request);
    expect(response.status).toBe(502);
  });

  it("returns 502 when network fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("ECONNRESET"));

    const request = buildRequest({
      question: "Quais as fraquezas do Pikachu?",
      pokemon: validPokemon,
    });

    const response = await POST(request);
    expect(response.status).toBe(502);
  });

  it("returns 429 after exceeding the rate limit", async () => {
    // Use mockImplementation so a NEW Response is created on every call.
    // A single Response body can only be consumed once; reusing it would
    // make the 2nd call fail when route.ts calls response.json().
    fetchMock.mockImplementation(async () => buildSuccessResponse("ok"));

    // Unique IP so this test does not collide with previous ones.
    const headers = { "x-forwarded-for": "10.0.0.1" };

    // 10 successful calls should hit the limit but still be allowed.
    for (let i = 0; i < 10; i++) {
      const req = buildRequest(
        { question: "Quais as fraquezas?", pokemon: validPokemon },
        headers,
      );
      const res = await POST(req);
      expect(res.status).toBe(200);
    }

    // 11th call should be blocked with 429 + Retry-After header.
    const blockedReq = buildRequest(
      { question: "Quais as fraquezas?", pokemon: validPokemon },
      headers,
    );
    const blockedRes = await POST(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get("Retry-After")).toBeTruthy();
  });

  it("returns 500 when OPENROUTER_API_KEY is missing", async () => {
    delete process.env.OPENROUTER_API_KEY;

    const request = buildRequest({
      question: "Quais as fraquezas do Pikachu?",
      pokemon: validPokemon,
    });

    const response = await POST(request);
    expect(response.status).toBe(500);
  });
});
