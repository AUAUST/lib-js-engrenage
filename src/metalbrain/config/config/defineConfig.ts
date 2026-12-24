import type { MetalbrainInput } from "#metalbrain/config/types";
import type { Resolvable } from "#types";

/**
 * Returns `config` unchanged, typing metalbrain's configuration; a function
 * computes it when the configuration loads.
 */
export function defineConfig(
  config: Resolvable<MetalbrainInput>,
): Resolvable<MetalbrainInput> {
  return config;
}
