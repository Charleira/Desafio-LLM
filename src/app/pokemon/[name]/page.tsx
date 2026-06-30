import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPokemonByName } from "@/lib/pokeapi/client";
import { mapToPokemon } from "@/lib/pokeapi/mappers";
import { PokemonNotFoundError } from "@/lib/pokeapi/errors";
import { PokemonTypeBadge } from "@/components/pokemon/PokemonTypeBadge";
import { PokemonStats } from "@/components/pokemon/PokemonStats";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { capitalize, formatPokemonId } from "@/lib/utils";
import type { Pokemon } from "@/types/pokemon";

interface PageProps {
  params: Promise<{ name: string }>;
}

const backLinkClass =
  "mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50";

const articleClass =
  "grid gap-8 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 md:grid-cols-[300px_1fr] md:p-8";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  const pretty = capitalize(name);
  return {
    title: pretty,
    description: `Detalhes, estatisticas e estrategias para ${pretty}.`,
  };
}

export default async function PokemonDetailPage({ params }: PageProps) {
  const { name } = await params;

  let pokemon: Pokemon;
  try {
    const detail = await getPokemonByName(name);
    pokemon = mapToPokemon(detail);
  } catch (error) {
    if (error instanceof PokemonNotFoundError) {
      notFound();
    }
    throw error;
  }

  const altText = `Arte oficial de ${capitalize(pokemon.name)}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/" className={backLinkClass}>
        Voltar para a Pokedex
      </Link>

      <article className={articleClass}>
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-64 w-64">
            <Image
              src={pokemon.sprite}
              alt={altText}
              fill
              sizes="(max-width: 768px) 256px, 256px"
              className="object-contain"
              priority
              unoptimized
            />
          </div>
          <span className="font-mono text-sm text-zinc-500 dark:text-zinc-400">
            {formatPokemonId(pokemon.id)}
          </span>
        </div>

        <div className="flex flex-col gap-6">
          <header>
            <h1 className="text-4xl font-bold capitalize tracking-tight text-zinc-900 dark:text-zinc-50">
              {capitalize(pokemon.name)}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {pokemon.types.map((type) => (
                <PokemonTypeBadge key={type} type={type} />
              ))}
            </div>
          </header>

          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-zinc-100 px-4 py-3 dark:bg-zinc-800">
              <dt className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Altura
              </dt>
              <dd className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {(pokemon.height / 10).toFixed(1)} m
              </dd>
            </div>
            <div className="rounded-xl bg-zinc-100 px-4 py-3 dark:bg-zinc-800">
              <dt className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Peso
              </dt>
              <dd className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {(pokemon.weight / 10).toFixed(1)} kg
              </dd>
            </div>
          </dl>

          <section>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Habilidades
            </h2>
            <ul className="flex flex-wrap gap-2">
              {pokemon.abilities.map((ability) => (
                <li
                  key={ability}
                  className="rounded-lg bg-blue-100 px-3 py-1 text-sm font-medium capitalize text-blue-800 dark:bg-blue-950 dark:text-blue-200"
                >
                  {ability.replace(/-/g, " ")}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Atributos base
            </h2>
            <PokemonStats stats={pokemon.stats} />
          </section>

          <div className="flex flex-col items-start gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Quer saber estrategias, fraquezas ou curiosidades?
            </p>
            <ChatPanel pokemon={pokemon} />
          </div>
        </div>
      </article>
    </main>
  );
}
