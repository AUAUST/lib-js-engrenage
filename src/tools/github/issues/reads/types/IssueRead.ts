import type { CachedIssue } from "#tools/github/issues/reads/types/CachedIssue";
import type { File } from "#types/File";

export interface IssueRead {
  readonly file: File;
  readonly issue: CachedIssue;
  readonly body: string;
  readonly bodyLine: number;
  readonly draft: File | undefined;
}
