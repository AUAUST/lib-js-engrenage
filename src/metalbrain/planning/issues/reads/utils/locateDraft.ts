import {
  draftExtension,
  issueDraftsDirectory,
} from "#metalbrain/planning/issues/reads/constants";
import type { File } from "#types";

export function locateDraft(stem: string): File {
  return `${issueDraftsDirectory}${stem}${draftExtension}`;
}
