import type { Directories } from "#types/Directories.ts";
import type { File } from "#types/File.ts";

export interface ResolvedData {
  readonly active: boolean;
  readonly dirs: Directories;
  readonly exports: Readonly<Record<string, File>>;
}
