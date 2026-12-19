import { isString } from "@auaust/toolkit";
import { assemble } from "@auaust/toolkit/array";

import type { RoadmapEntry } from "#tools/github/issues/contract";
import type { DraftManifest } from "#tools/github/issues/drafts/types";

/**
 * The texts of `manifest` publishing renders references in.
 */
export function listManifestTexts({
  title,
  subIssues = [],
  resplit,
}: DraftManifest): readonly string[] {
  return assemble(
    [title],
    subIssues
      .filter((entry): entry is RoadmapEntry => !isString(entry))
      .map(({ gist }) => gist),
    resplit !== undefined && [resplit],
  );
}
