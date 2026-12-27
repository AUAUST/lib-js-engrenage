import type { ManagedListOption } from "@auaust/nexus/options";

import type { Filesystem } from "#foundation/filesystem";
import type { Directory, File, Files, Glob, Globs } from "#types";

/**
 * The resolved `git` config section. `root` is the repository root, which may
 * lie above the project root, and `filesystem` is rooted there; the promised
 * values are computed on each read.
 */
export interface ResolvedGit {
  readonly local: {
    readonly gitignore: boolean;
    readonly files: ManagedListOption<Glob> | undefined;
  };
  readonly gitignore: Promise<File | undefined>;
  readonly ignoreFiles: Promise<Files>;
  readonly excludeFiles: Promise<Files>;
  readonly ignored: Promise<Globs>;
  readonly root: Directory;
  readonly filesystem: Filesystem;
}
