import type { Pokemon, PokemonStats, PokemonSummary } from '@/types/pokemon';
import type { PokemonDetailDto } from './schemas';

const OFFICIAL_ARTWORK_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

const FALLBACK_SPRITE = `${OFFICIAL_ARTWORK_BASE}/0.png`;

/**
 * Extracts the numeric ID from a PokéAPI resource URL.
 * Example: "https://pokeapi.co/api/v2/pokemon/25/" -> 25
 */
export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);
  if (!match || !match[1]) {
    throw new Error(`Cannot extract Pokémon ID from URL: ${url}`);
  }
  return Number.parseInt(match[1], 10);
}

/**
 * Builds the official artwork sprite URL from a Pokémon ID.
 */
export function buildSpriteUrl(id: number): string {
  return `${OFFICIAL_ARTWORK_BASE}/${id}.png`;
}

const STAT_NAME_MAP: Record<string, keyof PokemonStats> = {
  hp: 'hp',
  attack: 'attack',
  defense: 'defense',
  'special-attack': 'specialAttack',
  'special-defense': 'specialDefense',
  speed: 'speed',
};

function buildStats(rawStats: PokemonDetailDto['stats']): PokemonStats {
  const stats: PokemonStats = {
    hp: 0,
    attack: 0,
    defense: 0,
    specialAttack: 0,
    specialDefense: 0,
    speed: 0,
  };

  for (const entry of rawStats) {
    const domainKey = STAT_NAME_MAP[entry.stat.name];
    if (domainKey) {
      stats[domainKey] = entry.base_stat;
    }
  }

  return stats;
}

/**
 * Maps the raw PokéAPI detail response into the domain Pokémon entity.
 */
export function mapToPokemon(detail: PokemonDetailDto): Pokemon {
  const officialArtwork = detail.sprites.other?.['official-artwork']?.front_default;
  const fallback = detail.sprites.front_default;
  const sprite = officialArtwork ?? fallback ?? buildSpriteUrl(detail.id) ?? FALLBACK_SPRITE;

  return {
    id: detail.id,
    name: detail.name,
    types: detail.types.map((t) => t.type.name),
    abilities: detail.abilities.map((a) => a.ability.name),
    stats: buildStats(detail.stats),
    sprite,
    height: detail.height,
    weight: detail.weight,
  };
}

/**
 * Maps a list item (name + URL) into a lightweight summary
 * suitable for grid rendering.
 */
export function mapToSummary(item: { name: string; url: string }): PokemonSummary {
  const id = extractIdFromUrl(item.url);
  return {
    id,
    name: item.name,
    sprite: buildSpriteUrl(id),
  };
}