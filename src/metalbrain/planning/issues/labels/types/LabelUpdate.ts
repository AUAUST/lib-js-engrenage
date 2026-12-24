import type { NamedLabel } from "#metalbrain/planning/issues/labels/types/NamedLabel.ts";

export interface LabelUpdate extends NamedLabel {
  readonly current: string;
}
