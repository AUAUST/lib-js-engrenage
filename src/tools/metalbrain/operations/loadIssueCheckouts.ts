import { resolveIssueCheckouts } from "#metalbrain/planning";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";
import { readLinkedCheckouts } from "#tools/pnpm";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * The checkouts whose commits count for issues: the one at `root`, those linked
 * to it and those `named`, as `<repo>=<directory>[@<ref>]`.
 */
export async function loadIssueCheckouts(
  config: LoadedConfig,
  root: Directory,
  named: readonly string[] = [],
) {
  const [
    {
      git,
      options: { repositories },
    },
    linked,
  ] = await Promise.all([loadPlanningHost(config), readLinkedCheckouts(root)]);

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
