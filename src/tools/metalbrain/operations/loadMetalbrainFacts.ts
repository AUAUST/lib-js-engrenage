import { cache } from "@auaust/toolkit/function";

import { createMetalbrainFacts, type MetalbrainFacts } from "#metalbrain/facts";
import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { LoadedConfig } from "#project/config";

async function buildFacts(config: LoadedConfig): Promise<MetalbrainFacts> {
  const [{ wordCaps, outputLimit }, extensions] = await Promise.all([
    config.resolve("agents"),
    listActiveExtensions(config),
  ]);

  return createMetalbrainFacts({
    wordCaps,
    outputLimit,
    metalbrain: resolveMetalbrainPackage(),
    extensions,
  });
}

/**
 * The manifest metalbrain renders instructions from, built once per loaded config
 * out of its `agents` section and active extensions.
 */
export const loadMetalbrainFacts = cache(buildFacts);
