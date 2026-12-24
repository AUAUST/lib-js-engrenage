import type { OutputOf } from "#foundation/options";
import type { metalbrainSchema } from "#metalbrain/config/config/schemas/metalbrainSchema.ts";
import type { DeclaredLabel } from "#metalbrain/planning";
import type { Directory, File } from "#types";

type Options = OutputOf<typeof metalbrainSchema>;

/**
 * Metalbrain's options as `file` states them, each unset one at its default,
 * with the directory holding the config.
 */
export interface MetalbrainConfig {
  readonly root: Directory;
  readonly file: File;
  readonly options: Omit<Options, "github"> & {
    readonly github: Omit<Options["github"], "labels"> & {
      readonly labels: Readonly<Record<string, DeclaredLabel>>;
    };
  };
}
