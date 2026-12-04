import type { JsonEdit } from "#foundation/json/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { TsconfigTarget } from "#project/tsconfig/types/TsconfigTarget.ts";

/**
 * Computes the JSON edits sync applies to one tsconfig target, empty when
 * it does not apply; edits to unmanaged paths are dropped, and the target's
 * `compilerOptions` apply after every producer's.
 */
export type TsconfigProducer = (
  config: LoadedConfig,
  target: TsconfigTarget,
) => readonly JsonEdit[] | Promise<readonly JsonEdit[]>;
