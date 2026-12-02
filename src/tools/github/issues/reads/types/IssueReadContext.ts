import type { Filesystem } from "#foundation/filesystem/index";
import type { GithubClient } from "#tools/github/issues/api/index";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext";
import type { Directory } from "#types/Directory";

export interface IssueReadContext extends StemContext {
  readonly root: Directory;
  readonly filesystem: Filesystem;
  readonly cache: Directory;
  client(): Promise<GithubClient>;
}
