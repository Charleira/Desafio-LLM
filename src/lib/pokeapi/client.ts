import { PokeApiError, PokemonNotFoundError } from './errors';
import {
  PokemonDetailSchema,
  PokemonListResponseSchema,
  type PokemonDetailDto,
  type PokemonListResponse,
} from './schemas';

const BASE_URL = 'https://pokeapi.co/api/v2';
const REVALIDATE_SECONDS = 60 * 60; // 1 hour

export interface GetPokemonListParams {
  limit?: number;
  offset?: number;
}

interface FetchOptions {
  revalidate?: number;
}

async function pokeFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<{ status: number; data: unknown }> {
  const url = `${BASE_URL}${path}`;
  const revalidate = options.revalidate ?? REVALIDATE_SECONDS;

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    next: { revalidate },
  });

  if (!response.ok) {
    return { status: response.status, data: null };
  }

  const data: unknown = await response.json();
  return { status: response.status, data };
}

/**
 * Retrieves a paginated list of Pokémon.
 */
export async function getPokemonList(
  params: GetPokemonListParams = {},
): Promise<PokemonListResponse> {
  const limit = params.limit ?? 24;
  const offset = params.offset ?? 0;

  const { status, data } = await pokeFetch(`/pokemon?limit=${limit}&offset=${offset}`);

  if (status >= 400) {
    throw new PokeApiError(`Failed to fetch Pokémon list (HTTP ${status})`, status);
  }

  const parsed = PokemonListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw new PokeApiError(
      `Invalid Pokémon list response: ${parsed.error.message}`,
      502,
    );
  }

  return parsed.data;
}

/**
 * Retrieves a Pokémon by its name or numeric ID.
 *
 * @throws {PokemonNotFoundError} when the API returns 404.
 * @throws {PokeApiError} for other failures.
 */
export async function getPokemonByName(name: string): Promise<PokemonDetailDto> {
  const identifier = name.trim().toLowerCase();

  if (identifier.length === 0) {
    throw new PokeApiError('Pokémon name must not be empty', 400);
  }

  const { status, data } = await pokeFetch(`/pokemon/${encodeURIComponent(identifier)}`);

  if (status === 404) {
    throw new PokemonNotFoundError(identifier);
  }

  if (status >= 400) {
    throw new PokeApiError(`Failed to fetch Pokémon "${identifier}" (HTTP ${status})`, status);
  }

  const parsed = PokemonDetailSchema.safeParse(data);
  if (!parsed.success) {
    throw new PokeApiError(
      `Invalid Pokémon detail response: ${parsed.error.message}`,
      502,
    );
  }

  return parsed.data;
}