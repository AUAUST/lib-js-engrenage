import type {
  AgentCommit,
  AgentProgress,
  AgentRun,
} from "#metalbrain/runtimes/types";

function isSameIssue(left: string, right: string): boolean {
  return left.toLowerCase() === right.toLowerCase();
}

/**
 * The progress of each run briefed on issues: an issue a commit names goes to
 * the latest run briefed on it started before the commit's author date.
 */
export function attributeAgentCommits(
  runs: readonly AgentRun[],
  commits: readonly AgentCommit[],
): ReadonlyMap<AgentRun, AgentProgress> {
  const briefed = runs.filter(({ issues = [] }) => issues.length > 0);

  function findRun(issue: string, authored: string) {
    return briefed
      .filter(({ issues = [], started }) => {
        return (
          started !== undefined &&
          Date.parse(started) <= Date.parse(authored) &&
          issues.some((briefedIssue) => isSameIssue(briefedIssue, issue))
        );
      })
      .toSorted((left, right) => {
        return Date.parse(right.started ?? "") - Date.parse(left.started ?? "");
      })
      .at(0);
  }

  const attributed = commits.flatMap(({ authored, closes, towards }) => {
    return [
      ...closes.map((issue) => {
        return { relation: "closes", issue } as const;
      }),
      ...towards.map((issue) => {
        return { relation: "towards", issue } as const;
      }),
    ].map((reference) => {
      return { ...reference, run: findRun(reference.issue, authored) };
    });
  });

  return new Map(
    briefed.map((run) => {
      function list(relation: "closes" | "towards") {
        return (run.issues ?? []).filter((briefedIssue) => {
          return attributed.some((reference) => {
            return (
              reference.run === run &&
              reference.relation === relation &&
              isSameIssue(reference.issue, briefedIssue)
            );
          });
        });
      }

      const closes = list("closes");

      const towards = list("towards");

      return [
        run,
        {
          closes,
          towards,
          stalled: (
            (run.thoroughness?.warnings.length ?? 0) > 0 &&
            closes.length === 0 &&
            towards.length === 0
          ),
        },
      ];
    }),
  );
}
