import type { Directories, Glob } from "#types";

export interface ExpectedWorkspaces {
  readonly glob: Glob;
  readonly dirs: Directories;
  readonly missing: Directories;
}
