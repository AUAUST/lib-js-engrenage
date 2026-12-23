import type { ManifestField } from "#metalbrain/planning/issues/drafts/types/ManifestField.ts";

export interface ManifestTarget {
  readonly repository: string;
  readonly labels: readonly string[];
  readonly types: readonly {
    readonly name: string;
    readonly nodeId: string;
    readonly fields: readonly ManifestField[];
  }[];
}
