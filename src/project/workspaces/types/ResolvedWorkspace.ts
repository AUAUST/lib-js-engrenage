import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";
import type { PackageName } from "#types/PackageName.ts";

export interface ResolvedWorkspace {
  readonly dir: Directory;
  readonly name: PackageName;
  readonly packageJson: File;
  readonly globs: Globs;
  readonly dependencies: Directories;
}
