import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy.ts";

export interface StoredCopy extends IssueCopy {
  readonly refreshed: number;
}
