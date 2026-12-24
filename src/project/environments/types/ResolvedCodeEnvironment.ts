import type { Directories, Globs } from "#types";

export interface ResolvedCodeEnvironment {
  readonly active: boolean;
  readonly dirs: Directories;
  readonly generated: Globs;
  readonly globs: Globs;
}
