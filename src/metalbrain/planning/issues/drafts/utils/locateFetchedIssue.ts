import { fetchedExtension } from "#metalbrain/planning/issues/drafts/constants";
import { issueDraftsDirectory } from "#metalbrain/planning/issues/reads/constants";
import type { File } from "#types";

export function locateFetchedIssue(stem: string): File {
  return `${issueDraftsDirectory}${stem}${fetchedExtension}`;
}
