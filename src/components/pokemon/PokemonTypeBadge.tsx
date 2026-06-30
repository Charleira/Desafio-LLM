import { cn, capitalize } from '@/lib/utils';

const TYPE_COLORS: Record<string, string> = {
  normal: 'bg-zinc-400 text-white',
  fire: 'bg-orange-500 text-white',
  water: 'bg-blue-500 text-white',
  grass: 'bg-green-500 text-white',
  electric: 'bg-yellow-400 text-zinc-900',
  ice: 'bg-cyan-300 text-zinc-900',
  fighting: 'bg-red-700 text-white',
  poison: 'bg-purple-600 text-white',
  ground: 'bg-amber-600 text-white',
  flying: 'bg-indigo-400 text-white',
  psychic: 'bg-pink-500 text-white',
  bug: 'bg-lime-500 text-white',
  rock: 'bg-stone-500 text-white',
  ghost: 'bg-violet-700 text-white',
  dragon: 'bg-indigo-700 text-white',
  dark: 'bg-zinc-800 text-white',
  steel: 'bg-slate-400 text-white',
  fairy: 'bg-pink-300 text-zinc-900',
};

const PT_BR_TYPE_LABELS: Record<string, string> = {
  normal: 'Normal',
  fire: 'Fogo',
  water: 'Água',
  grass: 'Planta',
  electric: 'Elétrico',
  ice: 'Gelo',
  fighting: 'Lutador',
  poison: 'Veneno',
  ground: 'Terra',
  flying: 'Voador',
  psychic: 'Psíquico',
  bug: 'Inseto',
  rock: 'Pedra',
  ghost: 'Fantasma',
  dragon: 'Dragão',
  dark: 'Sombrio',
  steel: 'Aço',
  fairy: 'Fada',
};

interface PokemonTypeBadgeProps {
  type: string;
  size?: 'sm' | 'md';
}

export function PokemonTypeBadge({ type, size = 'md' }: PokemonTypeBadgeProps) {
  const colorClass = TYPE_COLORS[type] ?? 'bg-zinc-500 text-white';
  const label = PT_BR_TYPE_LABELS[type] ?? capitalize(type);
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold capitalize shadow-sm',
        sizeClass,
        colorClass,
      )}
    >
      {label}
    </span>
  );
}