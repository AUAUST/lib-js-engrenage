import type { Directories } from "#types";

export interface ResolvedStatic {
  readonly active: boolean;
  readonly dirs: Directories;
}
