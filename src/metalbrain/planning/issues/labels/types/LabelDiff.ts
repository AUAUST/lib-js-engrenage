import type { LabelUpdate } from "#metalbrain/planning/issues/labels/types/LabelUpdate.ts";
import type { NamedLabel } from "#metalbrain/planning/issues/labels/types/NamedLabel.ts";

export interface LabelDiff {
  readonly create: readonly NamedLabel[];
  readonly update: readonly LabelUpdate[];
  readonly extra: readonly string[];
}
