/**
 * Domain types for Pokémon entities.
 * These are decoupled from the PokéAPI shape so that UI and business logic
 * remain stable even if the API response format changes.
 */

export type PokemonStatName =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'specialAttack'
  | 'specialDefense'
  | 'speed';

export type PokemonStats = Record<PokemonStatName, number>;

export interface Pokemon {
  id: number;
  name: string;
  types: string[];
  abilities: string[];
  stats: PokemonStats;
  /** Sprite URL (official artwork). */
  sprite: string;
  /** Height in decimetres (raw API value). Divide by 10 for metres. */
  height: number;
  /** Weight in hectograms (raw API value). Divide by 10 for kilograms. */
  weight: number;
}

export interface PokemonSummary {
  id: number;
  name: string;
  sprite: string;
}

export interface PokemonListPage {
  results: PokemonSummary[];
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
}