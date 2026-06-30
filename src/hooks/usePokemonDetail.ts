'use client';

import { useQuery } from '@tanstack/react-query';
import { getPokemonByName } from '@/lib/pokeapi/client';
import { mapToPokemon } from '@/lib/pokeapi/mappers';
import type { Pokemon } from '@/types/pokemon';

export function usePokemonDetail(name: string | null) {
  return useQuery<Pokemon>({
    queryKey: ['pokemon-detail', name],
    queryFn: async () => {
      if (!name) {
        throw new Error('Pokémon name is required');
      }
      const detail = await getPokemonByName(name);
      return mapToPokemon(detail);
    },
    enabled: Boolean(name),
    staleTime: 10 * 60 * 1000,
  });
}