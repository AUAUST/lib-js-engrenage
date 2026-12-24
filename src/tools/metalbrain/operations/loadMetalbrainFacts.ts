import { filterMap } from "@auaust/toolkit/array";
import { cache } from "@auaust/toolkit/function";

import { createMetalbrainFacts, type MetalbrainFacts } from "#metalbrain/facts";
import { resolveOwners } from "#metalbrain/planning";
import { listLanguageFiles } from "#project/environments";
import { gitReader } from "#tools/github";
import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { LoadedConfig } from "#project/config";

async function buildFacts(config: LoadedConfig): Promise<MetalbrainFacts> {
  const [
    { wordCaps, outputLimit, codeFiles },
    extensions,
    { owners: configured },
  ] = await Promise.all([
    config.resolve("agents"),
    listActiveExtensions(config),
    config.resolve("github"),
  ]);

  const [languages, owners] = await Promise.all([
    codeFiles === undefined ? config.resolve("environments.languages") : [],
    resolveOwners({
      git: gitReader,
      root: config.context.root,
      configured,
    }),
  ]);

  return createMetalbrainFacts({
    wordCaps,
    outputLimit,
    codeFiles: (
      codeFiles ??
      listLanguageFiles(
        filterMap(languages, (name) => config.context.languages.get(name)),
      )
    ),
    owners,
    metalbrain: resolveMetalbrainPackage(),
    extensions,
  });
}

/**
 * The manifest metalbrain renders instructions from, built once per loaded config
 * out of its `agents` section and active extensions.
 */
export const loadMetalbrainFacts = cache(buildFacts);
