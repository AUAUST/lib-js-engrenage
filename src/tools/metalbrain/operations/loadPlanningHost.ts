import { cache } from "@auaust/toolkit/function";

import { gitReader, issueCache, type PlanningHost } from "#tools/github";
import { createDraftSettler } from "#tools/metalbrain/adapters/createDraftSettler.ts";
import { loadWorkspace } from "#tools/metalbrain/operations/loadWorkspace.ts";
import type { LoadedConfig } from "#project/config";

async function buildPlanningHost(config: LoadedConfig): Promise<PlanningHost> {
  const [
    workspace,
    { contract, repositories },
    { wordCaps },
    caches,
  ] = await Promise.all([
    loadWorkspace(config),
    config.resolve("github"),
    config.resolve("agents"),
    config.resolve("cache"),
  ]);

  return {
    workspace,
    options: { contract, repositories },
    wordCaps,
    cache: caches.for(issueCache),
    reporter: config.context.reporter,
    git: gitReader,
    settler: createDraftSettler(config),
  };
}

/**
 * What planning receives from engrenage, built once per loaded config.
 */
export const loadPlanningHost = cache(buildPlanningHost);
