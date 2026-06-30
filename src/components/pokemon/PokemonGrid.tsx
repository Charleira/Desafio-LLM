import { Skeleton } from '@/components/ui/Skeleton';
import { PokemonCard } from './PokemonCard';
import type { PokemonSummary } from '@/types/pokemon';

interface PokemonGridProps {
  pokemons: PokemonSummary[];
  isLoading?: boolean;
  skeletonCount?: number;
}

export function PokemonGrid({ pokemons, isLoading, skeletonCount = 24 }: PokemonGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <Skeleton key={i} className="h-52 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (pokemons.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 py-16 text-center dark:border-zinc-700">
        <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
          Nenhum Pokémon encontrado
        </p>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Tente buscar por outro nome ou voltar para a página anterior.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {pokemons.map((pokemon) => (
        <PokemonCard key={pokemon.id} pokemon={pokemon} />
      ))}
    </div>
  );
}