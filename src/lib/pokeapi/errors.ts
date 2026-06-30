/**
 * Typed errors thrown by the PokéAPI client.
 */

export class PokeApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'PokeApiError';
    this.status = status;
  }
}

export class PokemonNotFoundError extends PokeApiError {
  constructor(identifier: string) {
    super(`Pokémon not found: ${identifier}`, 404);
    this.name = 'PokemonNotFoundError';
  }
}