import type { Filesystem } from "#metalbrain/files";
import type { GithubClient } from "#metalbrain/planning/issues/api";
import type { StemContext } from "#metalbrain/planning/issues/reads/types/StemContext.ts";
import type { Directory } from "#types";

export interface IssueReadContext extends StemContext {
  readonly root: Directory;
  readonly filesystem: Filesystem;
  readonly cache: Directory;
  client(): Promise<GithubClient>;
}
