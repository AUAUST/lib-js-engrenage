import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy";

export interface StoredCopy extends IssueCopy {
  readonly refreshed: number;
}
