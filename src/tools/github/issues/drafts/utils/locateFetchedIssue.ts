import { fetchedExtension } from "#tools/github/issues/drafts/constants";
import { issueDraftsDirectory } from "#tools/github/issues/reads/constants";
import type { File } from "#types/File";

export function locateFetchedIssue(stem: string): File {
  return `${issueDraftsDirectory}${stem}${fetchedExtension}`;
}
