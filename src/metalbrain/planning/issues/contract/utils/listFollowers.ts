import { includesIssue } from "#metalbrain/planning/issues/contract/utils/includesIssue.ts";
import { isSameIssue } from "#metalbrain/planning/issues/contract/utils/isSameIssue.ts";
import type {
  BatchCandidate,
  IssueAudience,
  IssueLocation,
  IssueShapeAudience,
} from "#metalbrain/planning/issues/contract/types";

function isAgentAudience(
  audience: IssueShapeAudience | undefined,
): audience is IssueAudience {
  return audience === "worker" || audience === "debugger";
}

export function listFollowers(
  leaf: BatchCandidate,
  candidates: readonly BatchCandidate[],
): IssueLocation[] {
  const { audience } = leaf;

  if (!isAgentAudience(audience)) {
    return [];
  }

  const batch = [leaf.location];

  for (const sibling of leaf.later) {
    const candidate = candidates.find(({ location }) => {
      return isSameIssue(location, {
        repository: sibling.repository,
        number: sibling.issue.number,
      });
    });

    if (candidate?.closed === true) {
      continue;
    }

    const follows = (
      candidate !== undefined &&
      candidate.readyOnceUnblocked &&
      !candidate.remainder &&
      candidate.audience === audience &&
      candidate.location.repository.toLowerCase() ===
        leaf.location.repository.toLowerCase() &&
      candidate.openBlockers.every((blocker) => {
        return includesIssue(batch, blocker);
      })
    );

    if (!follows) {
      break;
    }

    batch.push(candidate.location);
  }

  return batch.slice(1);
}
