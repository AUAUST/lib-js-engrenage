import { findIssueStem } from "#metalbrain/planning/issues/reads/utils/findIssueStem.ts";
import { locateDraft } from "#metalbrain/planning/issues/reads/utils/locateDraft.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { IssueReadContext } from "#metalbrain/planning/issues/reads/types";
import type { File } from "#types";

export async function findIssueDraft(
  context: IssueReadContext,
  location: IssueLocation,
): Promise<File | undefined> {
  const stem = findIssueStem(location, context);

  if (stem === undefined) {
    return;
  }

  const draft = locateDraft(stem);

  return (await context.filesystem.exists(draft)) ? draft : undefined;
}
