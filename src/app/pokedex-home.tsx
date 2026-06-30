'use client';

import { useMemo, useState } from 'react';
import { usePokemonList } from '@/hooks/usePokemonList';
import { PokemonGrid } from '@/components/pokemon/PokemonGrid';

const PAGE_SIZE = 24;

export function PokedexHome() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading, isError, refetch, isFetching } = usePokemonList({
    page,
    pageSize: PAGE_SIZE,
  });

  const filteredResults = useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLowerCase();
    if (term.length === 0) return data.results;
    return data.results.filter((p) => p.name.includes(term));
  }, [data, search]);

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          🔴 Pokédex Inteligente
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Explore Pokémon e converse com a IA para tirar suas dúvidas.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar nesta página..."
          aria-label="Buscar Pokémon na página atual"
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2 text-zinc-900 placeholder:text-zinc-400 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 sm:max-w-xs"
        />

        {data && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Página <strong>{page}</strong> de <strong>{totalPages}</strong> · {data.count}{' '}
            Pokémon no total
          </p>
        )}
      </div>

      {isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-300 bg-red-50 py-12 text-center dark:border-red-900 dark:bg-red-950/30">
          <p className="text-lg font-semibold text-red-700 dark:text-red-300">
            Não foi possível carregar a lista
          </p>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <PokemonGrid pokemons={filteredResults} isLoading={isLoading} />
      )}

      <nav
        aria-label="Paginação"
        className="mt-8 flex items-center justify-center gap-4"
      >
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={!data?.hasPrevious || isFetching}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
        >
          ← Anterior
        </button>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={!data?.hasNext || isFetching}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
        >
          Próxima →
        </button>
      </nav>
    </main>
  );
}