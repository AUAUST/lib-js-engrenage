import type { OptionOrigin, OptionPath } from "@auaust/nexus/options";

/**
 * The config option a structure value comes from: the environment's options `key`,
 * the option `path` from its input name, and the layer that set it, when read.
 *
 * @experimental
 */
export interface OptionSource {
  readonly key: string;
  readonly path: OptionPath;
  readonly origin?: OptionOrigin;
}
