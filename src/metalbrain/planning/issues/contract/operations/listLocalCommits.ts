import { renderReference } from "#foundation/references";
import type {
  IssueCheckout,
  IssueLocation,
  LocalCommit,
  LocalCommits,
} from "#metalbrain/planning/issues/contract/types";

function toKey({ repository, number }: IssueLocation) {
  return renderReference({ repository: repository.toLowerCase(), number });
}

/**
 * The commits of `checkouts` by the issues they close or advance, an issue
 * counted wherever its repository's or another checkout's commit names it.
 */
export async function listLocalCommits(
  checkouts: readonly IssueCheckout[],
): Promise<LocalCommits> {
  const listed = await Promise.all(
    checkouts.map(async ({ repository, listCommits }) => {
      const commits = await listCommits();

      return commits.map((commit): LocalCommit => {
        return { ...commit, repository };
      });
    }),
  );

  function group(relation: "closes" | "towards") {
    const commits = new Map<string, Set<LocalCommit>>();

    for (const commit of listed.flat()) {
      for (const issue of commit[relation]) {
        const key = toKey({
          repository: issue.repository ?? commit.repository,
          number: issue.number,
        });

        commits.set(key, (commits.get(key) ?? new Set()).add(commit));
      }
    }

    return (issue: IssueLocation): readonly LocalCommit[] => {
      return [...(commits.get(toKey(issue)) ?? [])];
    };
  }

  const closes = group("closes");

  return {
    checkouts,
    closedBy(issue) {
      return closes(issue).find(({ pushed }) => !pushed);
    },
    towards: group("towards"),
    closes,
  };
}
