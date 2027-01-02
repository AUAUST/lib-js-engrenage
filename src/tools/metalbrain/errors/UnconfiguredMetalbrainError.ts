import { metalbrain } from "#constants";
import type { Directory } from "#types";

/**
 * The project at `root` declares metalbrain's package without the config
 * metalbrain reads.
 */
export class UnconfiguredMetalbrainError extends Error {
  override readonly name = "UnconfiguredMetalbrainError";

  constructor(root: Directory) {
    super(
      `${root} declares ${metalbrain} but holds no .config/metalbrain.ts: create it, default-exporting \`defineMetalbrainConfig.at(import.meta.url)()\` of @auaust/engrenage/metalbrain`,
    );
  }
}
