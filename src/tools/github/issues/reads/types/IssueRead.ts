import type { CachedIssue } from "#tools/github/issues/reads/types/CachedIssue.ts";
import type { LocatedCopy } from "#tools/github/issues/reads/types/LocatedCopy.ts";
import type { File } from "#types/File.ts";

export interface IssueRead extends LocatedCopy {
  readonly issue: CachedIssue;
  readonly body: string;
  readonly draft: File | undefined;
}
