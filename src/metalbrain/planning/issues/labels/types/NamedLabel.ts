import type { DeclaredLabel } from "#metalbrain/planning/issues/labels/types/DeclaredLabel.ts";

export interface NamedLabel extends DeclaredLabel {
  readonly name: string;
}
