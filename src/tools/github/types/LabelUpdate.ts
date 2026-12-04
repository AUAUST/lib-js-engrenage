import type { NamedLabel } from "#tools/github/types/NamedLabel.ts";

export interface LabelUpdate extends NamedLabel {
  readonly current: string;
}
