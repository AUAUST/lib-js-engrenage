import { parseWorkReference } from "#foundation/references";
import { resolveStem } from "#metalbrain/planning/issues/reads";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

export function resolveIssueLocation(
  reference: string,
  context: Pick<DraftsContext, "repository" | "registry">,
  numbers: ReadonlyMap<string, IssueLocation>,
): IssueLocation {
  const parsed = parseWorkReference(reference);

  if (parsed === undefined) {
    throw new Error(`${reference} is not a reference`);
  }

  const { repository, stem } = resolveStem(parsed, context);

  const location = parsed.kind === "issue"
    ? { repository, number: parsed.number }
    : numbers.get(stem);

  if (location === undefined) {
    throw new Error(`${reference} has no issue number to publish`);
  }

  return location;
}
