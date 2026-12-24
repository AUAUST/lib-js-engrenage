import { join } from "node:path";

import { cache } from "@auaust/toolkit/function";

import { createDraftSettler } from "#metalbrain/commands/adapters/createDraftSettler.ts";
import { createProjectGitReader } from "#metalbrain/commands/adapters/createProjectGitReader.ts";
import { loadWorkspace } from "#metalbrain/commands/operations/loadWorkspace.ts";
import { issueCache, type PlanningHost } from "#metalbrain/planning";
import type { ProjectSource } from "#metalbrain/commands/ports";

async function buildPlanningHost(source: ProjectSource): Promise<PlanningHost> {
  const { root, reporter, syncCommand, host } = source;

  const [
    workspace,
    { contract, repositories },
    { wordCaps },
    located,
  ] = await Promise.all([
    loadWorkspace(source),
    source.loadGithub(),
    source.loadAgents(),
    host.locateCache?.(issueCache),
  ]);

  return {
    workspace,
    options: { contract, repositories },
    repositoryOption: source.describeOption("github.repository"),
    wordCaps,
    sheetCommand: syncCommand,
    cache: located ?? join(root, "node_modules", ".cache", issueCache),
    reporter,
    git: createProjectGitReader(source),
    settler: createDraftSettler(source),
  };
}

/**
 * What planning receives in a project, built once per source.
 */
export const loadPlanningHost = cache(buildPlanningHost);
