import type { InputOf } from "#foundation/options";
import type { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";

/**
 * What a project states in `.config/metalbrain.ts`.
 */
export type MetalbrainInput = NonNullable<InputOf<typeof metalbrainSchema>>;
