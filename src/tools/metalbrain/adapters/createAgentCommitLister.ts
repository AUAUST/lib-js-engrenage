import { renderReference } from "#foundation/references";
import { resolveIssueCheckouts } from "#metalbrain/planning";
import { listIssueCommits } from "#tools/git";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";
import { readLinkedCheckouts } from "#tools/pnpm";
import type { AgentCommitLister } from "#metalbrain/runtimes";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * Lists the commits at `HEAD` of the checkout at `root` and of each one linked
 * to it, an issue reference naming no repository read as its checkout's.
 */
export function createAgentCommitLister(
  root: Directory,
  config: LoadedConfig,
): AgentCommitLister {
  return async () => {
    const {
      git,
      options: { repositories },
    } = await loadPlanningHost(config);

    const checkouts = await resolveIssueCheckouts(
      {
        git,
        root,
        repositories,
        linked: await readLinkedCheckouts(root),
      },
      [],
    );

    const listed = await Promise.all(
      checkouts.map(async (checkout) => {
        // @debt reads only the history of each checkout's `HEAD`, so a run's commits on a branch not merged into it, such as an agent worktree's, count for no run
        const commits = await listIssueCommits(checkout.root, checkout.ref);

        return commits.map(({ hash, authored, closes, towards }) => {
          function render(issues: typeof closes) {
            return issues.map(({ repository, number }) => {
              return renderReference({
                repository: repository ?? checkout.repository,
                number,
              });
            });
          }

          return {
            hash,
            authored,
            closes: render(closes),
            towards: render(towards),
          };
        });
      }),
    );

    return listed.flat();
  };
}
