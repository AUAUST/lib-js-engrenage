import {
  draftExtension,
  issueDraftsDirectory,
} from "#tools/github/issues/reads/constants.ts";
import type { File } from "#types";

export function locateDraft(stem: string): File {
  return `${issueDraftsDirectory}${stem}${draftExtension}`;
}
