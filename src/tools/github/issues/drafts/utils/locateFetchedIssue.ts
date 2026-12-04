import { fetchedExtension } from "#tools/github/issues/drafts/constants.ts";
import { issueDraftsDirectory } from "#tools/github/issues/reads/constants.ts";
import type { File } from "#types";

export function locateFetchedIssue(stem: string): File {
  return `${issueDraftsDirectory}${stem}${fetchedExtension}`;
}
