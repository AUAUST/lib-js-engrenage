import {
  draftExtension,
  issueDraftsDirectory,
} from "#tools/github/issues/reads/constants";
import type { File } from "#types/File";

export function locateDraft(stem: string): File {
  return `${issueDraftsDirectory}${stem}${draftExtension}`;
}
