import Image from "next/image";
import Link from "next/link";
import { capitalize, formatPokemonId } from "@/lib/utils";
import type { PokemonSummary } from "@/types/pokemon";

interface PokemonCardProps {
  pokemon: PokemonSummary;
}

const cardClass =
  "group flex flex-col items-center rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-zinc-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700";

const imageClass =
  "object-contain transition-transform duration-300 group-hover:scale-110";

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const href = `/pokemon/${pokemon.name}`;
  const ariaLabel = `Ver detalhes de ${capitalize(pokemon.name)}`;
  const altText = `Sprite de ${capitalize(pokemon.name)}`;

  return (
    <Link href={href} aria-label={ariaLabel} className={cardClass}>
      <div className="relative h-32 w-32">
        <Image
          src={pokemon.sprite}
          alt={altText}
          fill
          sizes="128px"
          className={imageClass}
          priority={pokemon.id <= 6}
          unoptimized
        />
      </div>
      <span className="mt-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
        {formatPokemonId(pokemon.id)}
      </span>
      <span className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
        {capitalize(pokemon.name)}
      </span>
    </Link>
  );
}
