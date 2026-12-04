import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { GithubClient } from "#tools/github/issues/api/index.ts";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext.ts";
import type { Directory } from "#types/Directory.ts";

export interface IssueReadContext extends StemContext {
  readonly root: Directory;
  readonly filesystem: Filesystem;
  readonly cache: Directory;
  client(): Promise<GithubClient>;
}
