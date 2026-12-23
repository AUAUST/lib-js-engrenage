import { isString } from "@auaust/toolkit";

import type { DraftManifest } from "#metalbrain/planning/issues/drafts/types";

export function listDraftReferences(
  entries: DraftManifest["subIssues"],
): readonly string[] {
  return (entries ?? []).map((entry) => {
    return isString(entry) ? entry : entry.ref;
  });
}
