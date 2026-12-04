import type { Globs } from "#types";

export interface ResolvedTestsPatterns {
  readonly plain: Globs;
  readonly source: Globs;
  readonly dist: Globs;
}
