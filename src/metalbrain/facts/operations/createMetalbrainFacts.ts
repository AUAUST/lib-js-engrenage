import { createFragmentSources } from "#metalbrain/facts/operations/createFragmentSources.ts";
import type {
  FragmentExtension,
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
  extensions,
}: Omit<MetalbrainFacts, "fragments"> & {
  /**
   * Package shipping metalbrain's own instructions.
   */
  metalbrain: MetalbrainPackage;
  /**
   * Active extensions, whose fragments the manifest sources.
   */
  extensions: readonly FragmentExtension[];
}): MetalbrainFacts {
  return {
    wordCaps,
    outputLimit,
    codeFiles,
    owners,
    fragments: createFragmentSources(metalbrain, extensions),
  };
}
