import type { OutputOf } from "#foundation/options";
import type { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";
import type { DeclaredLabel } from "#metalbrain/planning";

type Options = OutputOf<typeof metalbrainSchema>;

/**
 * Metalbrain's options, each unset one at its default.
 */
export type MetalbrainOptions = Omit<Options, "github"> & {
  readonly github: Omit<Options["github"], "labels"> & {
    readonly labels: Readonly<Record<string, DeclaredLabel>>;
  };
};
