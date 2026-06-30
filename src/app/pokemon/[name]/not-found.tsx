import Link from "next/link";

const linkClass =
  "rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700";

export default function PokemonNotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-6xl">?</p>
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
        Pokemon nao encontrado
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Verifique o nome digitado ou volte para a lista para explorar outros Pokemon.
      </p>
      <Link href="/" className={linkClass}>
        Voltar para a Pokedex
      </Link>
    </main>
  );
}
