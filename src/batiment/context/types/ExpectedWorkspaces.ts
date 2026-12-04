import type { Directories } from "#types/Directories.ts";
import type { Glob } from "#types/Glob.ts";

export interface ExpectedWorkspaces {
  readonly glob: Glob;
  readonly dirs: Directories;
  readonly missing: Directories;
}
