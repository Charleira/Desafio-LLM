'use client';

import { useQuery } from '@tanstack/react-query';
import { getPokemonList } from '@/lib/pokeapi/client';
import { mapToSummary } from '@/lib/pokeapi/mappers';
import type { PokemonListPage } from '@/types/pokemon';

interface UsePokemonListParams {
  page: number;
  pageSize?: number;
}

const DEFAULT_PAGE_SIZE = 24;

export function usePokemonList({ page, pageSize = DEFAULT_PAGE_SIZE }: UsePokemonListParams) {
  return useQuery<PokemonListPage>({
    queryKey: ['pokemon-list', page, pageSize],
    queryFn: async () => {
      const offset = (page - 1) * pageSize;
      const response = await getPokemonList({ limit: pageSize, offset });

      return {
        results: response.results.map(mapToSummary),
        count: response.count,
        hasNext: response.next !== null,
        hasPrevious: response.previous !== null,
      };
    },
    staleTime: 5 * 60 * 1000,
    placeholderData: (previous) => previous,
  });
}