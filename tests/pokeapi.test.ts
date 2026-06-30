import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getPokemonByName,
  getPokemonList,
} from '@/lib/pokeapi/client';
import { PokeApiError, PokemonNotFoundError } from '@/lib/pokeapi/errors';
import {
  buildSpriteUrl,
  extractIdFromUrl,
  mapToPokemon,
  mapToSummary,
} from '@/lib/pokeapi/mappers';
import type { PokemonDetailDto } from '@/lib/pokeapi/schemas';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ----- client: getPokemonList -----

describe('getPokemonList', () => {
  it('returns parsed list data on success', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        count: 1302,
        next: 'https://pokeapi.co/api/v2/pokemon?offset=24&limit=24',
        previous: null,
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
          { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
        ],
      }),
    );

    const result = await getPokemonList({ limit: 24, offset: 0 });

    expect(result.count).toBe(1302);
    expect(result.results).toHaveLength(2);
    expect(result.results[0]?.name).toBe('bulbasaur');
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('throws PokeApiError on non-OK response', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

    await expect(getPokemonList()).rejects.toBeInstanceOf(PokeApiError);
  });

  it('throws PokeApiError when response shape is invalid', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ invalid: 'payload' }));

    await expect(getPokemonList()).rejects.toBeInstanceOf(PokeApiError);
  });
});

// ----- client: getPokemonByName -----

describe('getPokemonByName', () => {
  const validDetail: PokemonDetailDto = {
    id: 25,
    name: 'pikachu',
    height: 4,
    weight: 60,
    types: [{ type: { name: 'electric' } }],
    abilities: [{ ability: { name: 'static' } }],
    stats: [
      { base_stat: 35, stat: { name: 'hp' } },
      { base_stat: 55, stat: { name: 'attack' } },
      { base_stat: 40, stat: { name: 'defense' } },
      { base_stat: 50, stat: { name: 'special-attack' } },
      { base_stat: 50, stat: { name: 'special-defense' } },
      { base_stat: 90, stat: { name: 'speed' } },
    ],
    sprites: {
      front_default: 'https://example.com/pikachu.png',
      other: {
        'official-artwork': {
          front_default: 'https://example.com/official/pikachu.png',
        },
      },
    },
  };

  it('returns the parsed Pokémon detail on success', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(validDetail));

    const result = await getPokemonByName('pikachu');

    expect(result.name).toBe('pikachu');
    expect(result.id).toBe(25);
  });

  it('throws PokemonNotFoundError on 404', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

    await expect(getPokemonByName('missingno')).rejects.toBeInstanceOf(PokemonNotFoundError);
  });

  it('throws PokeApiError when name is empty', async () => {
    await expect(getPokemonByName('   ')).rejects.toBeInstanceOf(PokeApiError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('lowercases and trims the name before requesting', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(validDetail));

    await getPokemonByName('  PIKACHU  ');

    const calledUrl = fetchMock.mock.calls[0]?.[0];
    expect(String(calledUrl)).toContain('/pokemon/pikachu');
  });
});

// ----- mappers -----

describe('extractIdFromUrl', () => {
  it('extracts ID from a canonical PokéAPI URL', () => {
    expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25);
  });

  it('extracts ID without trailing slash', () => {
    expect(extractIdFromUrl('https://pokeapi.co/api/v2/pokemon/150')).toBe(150);
  });

  it('throws when URL has no ID segment', () => {
    expect(() => extractIdFromUrl('https://pokeapi.co/api/v2/berry/1/')).toThrow();
  });
});

describe('buildSpriteUrl', () => {
  it('builds the official artwork URL', () => {
    expect(buildSpriteUrl(25)).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    );
  });
});

describe('mapToPokemon', () => {
  it('maps the raw DTO into the domain entity using official artwork', () => {
    const dto: PokemonDetailDto = {
      id: 6,
      name: 'charizard',
      height: 17,
      weight: 905,
      types: [{ type: { name: 'fire' } }, { type: { name: 'flying' } }],
      abilities: [{ ability: { name: 'blaze' } }, { ability: { name: 'solar-power' } }],
      stats: [
        { base_stat: 78, stat: { name: 'hp' } },
        { base_stat: 84, stat: { name: 'attack' } },
        { base_stat: 78, stat: { name: 'defense' } },
        { base_stat: 109, stat: { name: 'special-attack' } },
        { base_stat: 85, stat: { name: 'special-defense' } },
        { base_stat: 100, stat: { name: 'speed' } },
      ],
      sprites: {
        front_default: 'https://example.com/charizard.png',
        other: {
          'official-artwork': {
            front_default: 'https://example.com/official/charizard.png',
          },
        },
      },
    };

    const pokemon = mapToPokemon(dto);

    expect(pokemon).toEqual({
      id: 6,
      name: 'charizard',
      types: ['fire', 'flying'],
      abilities: ['blaze', 'solar-power'],
      stats: {
        hp: 78,
        attack: 84,
        defense: 78,
        specialAttack: 109,
        specialDefense: 85,
        speed: 100,
      },
      sprite: 'https://example.com/official/charizard.png',
      height: 17,
      weight: 905,
    });
  });

  it('falls back to front_default when official artwork is missing', () => {
    const dto: PokemonDetailDto = {
      id: 1,
      name: 'bulbasaur',
      height: 7,
      weight: 69,
      types: [{ type: { name: 'grass' } }],
      abilities: [{ ability: { name: 'overgrow' } }],
      stats: [{ base_stat: 45, stat: { name: 'hp' } }],
      sprites: {
        front_default: 'https://example.com/bulbasaur.png',
      },
    };

    const pokemon = mapToPokemon(dto);
    expect(pokemon.sprite).toBe('https://example.com/bulbasaur.png');
  });
});

describe('mapToSummary', () => {
  it('builds a summary with ID and official artwork URL', () => {
    const summary = mapToSummary({
      name: 'pikachu',
      url: 'https://pokeapi.co/api/v2/pokemon/25/',
    });

    expect(summary).toEqual({
      id: 25,
      name: 'pikachu',
      sprite: buildSpriteUrl(25),
    });
  });
});