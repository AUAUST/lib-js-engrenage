import { cache } from "@auaust/toolkit/function";

import { createProjectGitReader } from "#metalbrain/commands/adapters/createProjectGitReader.ts";
import { listFeatures } from "#metalbrain/commands/operations/listFeatures.ts";
import { createMetalbrainFacts, type MetalbrainFacts } from "#metalbrain/facts";
import { resolveOwners } from "#metalbrain/planning";
import type { ProjectSource } from "#metalbrain/commands/ports";

async function buildFacts(source: ProjectSource): Promise<MetalbrainFacts> {
  const [
    { wordCaps, outputLimit },
    codeFiles,
    { packages },
    features,
    { owners: configured },
  ] = await Promise.all([
    source.loadAgents(),
    source.loadCodeFiles(),
    source.loadContributions(),
    listFeatures(source),
    source.loadGithub(),
  ]);

  return createMetalbrainFacts({
    wordCaps,
    outputLimit,
    codeFiles,
    owners: await resolveOwners({
      git: createProjectGitReader(source),
      root: source.root,
      configured,
    }),
    metalbrain: source.textPackage,
    features,
    packages,
  });
}

/**
 * The manifest metalbrain renders the instructions of `source`'s project from,
 * built once per source.
 */
export const loadMetalbrainFacts = cache(buildFacts);
