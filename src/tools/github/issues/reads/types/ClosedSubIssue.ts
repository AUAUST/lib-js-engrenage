import type { CachedRelation } from "#tools/github/issues/reads/types/CachedRelation";

export interface ClosedSubIssue {
  readonly kind: "closed";
  readonly reference: string;
  readonly relation: CachedRelation;
}
