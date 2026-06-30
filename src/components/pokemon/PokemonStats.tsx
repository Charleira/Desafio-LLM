import type { PokemonStats as PokemonStatsType } from '@/types/pokemon';

const STAT_LABELS: Record<keyof PokemonStatsType, string> = {
  hp: 'HP',
  attack: 'Ataque',
  defense: 'Defesa',
  specialAttack: 'Ataque Esp.',
  specialDefense: 'Defesa Esp.',
  speed: 'Velocidade',
};

const STAT_ORDER: (keyof PokemonStatsType)[] = [
  'hp',
  'attack',
  'defense',
  'specialAttack',
  'specialDefense',
  'speed',
];

const MAX_STAT = 255;

function getBarColor(value: number): string {
  if (value >= 120) return 'bg-emerald-500';
  if (value >= 80) return 'bg-lime-500';
  if (value >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
}

interface PokemonStatsProps {
  stats: PokemonStatsType;
}

export function PokemonStats({ stats }: PokemonStatsProps) {
  const total = STAT_ORDER.reduce((sum, key) => sum + stats[key], 0);

  return (
    <div className="space-y-3">
      {STAT_ORDER.map((key) => {
        const value = stats[key];
        const percentage = Math.min((value / MAX_STAT) * 100, 100);

        return (
          <div key={key} className="grid grid-cols-[100px_40px_1fr] items-center gap-3">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {STAT_LABELS[key]}
            </span>
            <span className="text-right font-mono text-sm text-zinc-900 dark:text-zinc-100">
              {value}
            </span>
            <div
              className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
              role="progressbar"
              aria-valuenow={value}
              aria-valuemin={0}
              aria-valuemax={MAX_STAT}
              aria-label={`${STAT_LABELS[key]}: ${value}`}
            >
              <div
                className={`h-full transition-all duration-500 ${getBarColor(value)}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}

      <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Total</span>
        <span className="font-mono text-base font-bold text-zinc-900 dark:text-zinc-100">
          {total}
        </span>
      </div>
    </div>
  );
}