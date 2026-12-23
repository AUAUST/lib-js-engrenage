import type { CachedRelation } from "#metalbrain/planning/issues/reads/types/CachedRelation.ts";

export interface ClosedSubIssue {
  readonly kind: "closed";
  readonly reference: string;
  readonly relation: CachedRelation;
}
