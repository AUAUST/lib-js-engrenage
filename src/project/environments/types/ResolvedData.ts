import type { Directories, File } from "#types";

export interface ResolvedData {
  readonly active: boolean;
  readonly dirs: Directories;
  readonly exports: Readonly<Record<string, File>>;
}
