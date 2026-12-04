import type { LabelUpdate } from "#tools/github/types/LabelUpdate.ts";
import type { NamedLabel } from "#tools/github/types/NamedLabel.ts";

export interface LabelDiff {
  readonly create: readonly NamedLabel[];
  readonly update: readonly LabelUpdate[];
  readonly extra: readonly string[];
}
