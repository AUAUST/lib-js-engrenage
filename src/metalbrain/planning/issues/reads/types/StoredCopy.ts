import type { IssueCopy } from "#metalbrain/planning/issues/reads/types/IssueCopy.ts";

export interface StoredCopy extends IssueCopy {
  readonly refreshed: number;
}
