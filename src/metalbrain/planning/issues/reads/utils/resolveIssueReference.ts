import { parseIssueReference } from "#foundation/references";
import { resolveStem } from "#metalbrain/planning/issues/reads/utils/resolveStem.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { StemContext } from "#metalbrain/planning/issues/reads/types";

/**
 * The issue `reference` names, in any form an issue takes, for `command`.
 *
 * @throws {Error} When it names no published issue or an unknown repository.
 */
export function resolveIssueReference(
  reference: string,
  command: string,
  context: StemContext,
): IssueLocation {
  const parsed = parseIssueReference(reference);

  if (parsed === undefined) {
    throw new Error(
      `${reference}: ${command} takes published issues, such as 123, <repo>.123 or <owner>/<repo>#123`,
    );
  }

  return {
    repository: resolveStem(parsed, context).repository,
    number: parsed.number,
  };
}
