import { describe, expect, it } from "vitest";
import { buildPokemonPrompt } from "@/lib/openrouter/prompts";

const basePokemon = {
  name: "charizard",
  types: ["fire", "flying"],
  abilities: ["blaze", "solar-power"],
  stats: {
    hp: 78,
    attack: 84,
    defense: 78,
    specialAttack: 109,
    specialDefense: 85,
    speed: 100,
  },
  height: 17,
  weight: 905,
};

describe("buildPokemonPrompt", () => {
  it("returns both system and user prompts", () => {
    const result = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "Quais as fraquezas?",
    });

    expect(result.system).toBeTruthy();
    expect(result.user).toBeTruthy();
  });

  it("enforces Brazilian Portuguese in the system prompt", () => {
    const { system } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "Qual a estrategia?",
    });

    expect(system.toLowerCase()).toContain("portugues brasileiro");
  });

  it("includes the refusal policy in the system prompt", () => {
    const { system } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "ola",
    });

    expect(system.toLowerCase()).toContain("recuse");
  });

  it("instructs to use the official type chart", () => {
    const { system } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "fraquezas?",
    });

    expect(system.toLowerCase()).toContain("tabela de tipos");
  });

  it("limits the answer to ~250 words", () => {
    const { system } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "estrategia",
    });

    expect(system).toContain("250 palavras");
  });

  it("includes the pokemon name in the user prompt", () => {
    const { user } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "Quem e voce?",
    });

    expect(user).toContain("charizard");
  });

  it("includes all stats in the user prompt", () => {
    const { user } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "stats",
    });

    expect(user).toContain("HP");
    expect(user).toContain("Ataque");
    expect(user).toContain("Defesa");
    expect(user).toContain("Velocidade");
    expect(user).toContain("109"); // special attack value
  });

  it("formats height and weight in metric units", () => {
    const { user } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "tamanho?",
    });

    expect(user).toContain("1.7 m");
    expect(user).toContain("90.5 kg");
  });

  it("trims the question before embedding it", () => {
    const { user } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "   Quais as fraquezas?   ",
    });

    expect(user).toContain("Quais as fraquezas?");
    expect(user).not.toContain("   Quais");
  });

  it("includes the question section header", () => {
    const { user } = buildPokemonPrompt({
      pokemon: basePokemon,
      question: "estrategia",
    });

    expect(user).toContain("### Pergunta do treinador");
  });
});
