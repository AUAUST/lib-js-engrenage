import { loadPlanningHost } from "#metalbrain/commands/operations/loadPlanningHost.ts";
import { resolveIssueCheckouts } from "#metalbrain/planning";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { Directory } from "#types";

/**
 * The checkouts whose commits count for issues: the one at `root`, those linked
 * to it and those `named`, as `<repo>=<directory>[@<ref>]`.
 */
export async function loadIssueCheckouts(
  source: ProjectSource,
  root: Directory,
  named: readonly string[] = [],
) {
  const [
    {
      git,
      options: { repositories },
    },
    linked = {},
  ] = await Promise.all([loadPlanningHost(source), source.host.listLinkedCheckouts?.(root)]);

  return resolveIssueCheckouts(
    {
      git,
      root,
      repositories,
      linked,
    },
    named,
  );
}
