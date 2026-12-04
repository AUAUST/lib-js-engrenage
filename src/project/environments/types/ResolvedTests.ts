import type { ResolvedCodeEnvironment } from "#project/environments/types/ResolvedCodeEnvironment.ts";
import type { ResolvedTestsPatterns } from "#project/environments/types/ResolvedTestsPatterns.ts";
import type { ResolvedEnvironmentTsconfig } from "#project/tsconfig";
import type { Directory, Globs } from "#types";

export interface ResolvedTests extends ResolvedCodeEnvironment {
  readonly mirror: boolean;
  readonly patterns: ResolvedTestsPatterns;
  readonly files: Globs;
  readonly fixtures: Globs;
  readonly coverageDir: Directory;
  readonly dist: { readonly tsconfig: ResolvedEnvironmentTsconfig };
}
