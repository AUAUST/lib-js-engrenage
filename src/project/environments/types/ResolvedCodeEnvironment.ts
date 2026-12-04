import type { Directories } from "#types/Directories.ts";
import type { Globs } from "#types/Globs.ts";

export interface ResolvedCodeEnvironment {
  readonly active: boolean;
  readonly dirs: Directories;
  readonly generated: Globs;
  readonly discovered: Globs;
  readonly globs: Globs;
}
