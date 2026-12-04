import type { Directories } from "#types/Directories.ts";

export interface ResolvedStatic {
  readonly active: boolean;
  readonly dirs: Directories;
}
