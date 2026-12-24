import { includesIssue } from "#metalbrain/planning/issues/contract/utils/includesIssue.ts";
import { isSameIssue } from "#metalbrain/planning/issues/contract/utils/isSameIssue.ts";
import type {
  BatchCandidate,
  BriefedIssue,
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
): BriefedIssue[] {
  if (!isAgentAudience(leaf.audience)) {
    return [];
  }

  const batch: IssueLocation[] = [leaf.location];

  const followers: BriefedIssue[] = [];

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

    if (candidate === undefined || !isAgentAudience(candidate.audience)) {
      break;
    }

    const { location, title, audience } = candidate;

    const follows = (
      candidate.readyOnceUnblocked &&
      !candidate.remainder &&
      location.repository.toLowerCase() ===
        leaf.location.repository.toLowerCase() &&
      candidate.openBlockers.every((blocker) => {
        return includesIssue(batch, blocker);
      })
    );

    if (!follows) {
      break;
    }

    batch.push(location);

    followers.push({
      ...location,
      title,
      audience,
    });
  }

  return followers;
}
