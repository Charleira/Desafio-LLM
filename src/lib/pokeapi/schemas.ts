import { z } from 'zod';

/**
 * Zod schemas for PokéAPI responses.
 * We only validate the fields we actually consume.
 */

export const PokemonListItemSchema = z.object({
  name: z.string(),
  url: z.string().url(),
});

export const PokemonListResponseSchema = z.object({
  count: z.number(),
  next: z.string().url().nullable(),
  previous: z.string().url().nullable(),
  results: z.array(PokemonListItemSchema),
});

const PokemonTypeSchema = z.object({
  type: z.object({ name: z.string() }),
});

const PokemonAbilitySchema = z.object({
  ability: z.object({ name: z.string() }),
});

const PokemonStatSchema = z.object({
  base_stat: z.number(),
  stat: z.object({ name: z.string() }),
});

const PokemonSpritesSchema = z.object({
  front_default: z.string().url().nullable(),
  other: z
    .object({
      'official-artwork': z
        .object({
          front_default: z.string().url().nullable(),
        })
        .optional(),
    })
    .optional(),
});

export const PokemonDetailSchema = z.object({
  id: z.number(),
  name: z.string(),
  height: z.number(),
  weight: z.number(),
  types: z.array(PokemonTypeSchema),
  abilities: z.array(PokemonAbilitySchema),
  stats: z.array(PokemonStatSchema),
  sprites: PokemonSpritesSchema,
});

export type PokemonListResponse = z.infer<typeof PokemonListResponseSchema>;
export type PokemonDetailDto = z.infer<typeof PokemonDetailSchema>;