import type { CachedIssue } from "#tools/github/issues/reads/types/CachedIssue";
import type { LocatedCopy } from "#tools/github/issues/reads/types/LocatedCopy";
import type { File } from "#types/File";

export interface IssueRead extends LocatedCopy {
  readonly issue: CachedIssue;
  readonly body: string;
  readonly draft: File | undefined;
}
