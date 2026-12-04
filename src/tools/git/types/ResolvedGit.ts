import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { ListOption } from "#foundation/options/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Files } from "#types/Files.ts";
import type { Glob } from "#types/Glob.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * The resolved `git` config section. `root` is the repository root, which may
 * lie above the project root, and `filesystem` is rooted there; the promised
 * values are computed on each read.
 */
export interface ResolvedGit {
  readonly local: {
    readonly gitignore: boolean;
    readonly files: ListOption<Glob> | undefined;
  };
  readonly gitignore: Promise<File | undefined>;
  readonly ignoreFiles: Promise<Files>;
  readonly excludeFiles: Promise<Files>;
  readonly ignored: Promise<Globs>;
  readonly root: Directory;
  readonly filesystem: Filesystem;
}
