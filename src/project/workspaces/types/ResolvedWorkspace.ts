import type { Directories, Directory, File, Globs, PackageName } from "#types";

export interface ResolvedWorkspace {
  readonly dir: Directory;
  readonly name: PackageName;
  readonly packageJson: File;
  readonly globs: Globs;
  readonly dependencies: Directories;
}
