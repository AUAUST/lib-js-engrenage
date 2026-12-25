import { createFragmentSources } from "#metalbrain/facts/operations/createFragmentSources.ts";
import type {
  ContributingPackage,
  MetalbrainFacts,
  MetalbrainPackage,
} from "#metalbrain/facts/types";

/**
 * Builds the manifest instructions render from, out of the config values it
 * states and the active extensions.
 */
export function createMetalbrainFacts({
  wordCaps,
  outputLimit,
  codeFiles,
  owners,
  metalbrain,
  features,
  packages,
}: Omit<MetalbrainFacts, "fragments"> & {
  /**
   * Package shipping metalbrain's own instructions.
   */
  metalbrain: MetalbrainPackage;
  /**
   * Active extensions, whose fragments the manifest sources.
   */
  features: Iterable<string>;
  /**
   * The package roots fragments are also sought in.
   */
  packages: readonly ContributingPackage[];
}): MetalbrainFacts {
  return {
    wordCaps,
    outputLimit,
    codeFiles,
    owners,
    fragments: createFragmentSources(metalbrain, { features, packages }),
  };
}
