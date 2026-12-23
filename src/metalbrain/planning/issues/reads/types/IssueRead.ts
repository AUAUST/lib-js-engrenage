import type { CachedIssue } from "#metalbrain/planning/issues/reads/types/CachedIssue.ts";
import type { LocatedCopy } from "#metalbrain/planning/issues/reads/types/LocatedCopy.ts";
import type { File } from "#types";

export interface IssueRead extends LocatedCopy {
  readonly issue: CachedIssue;
  readonly body: string;
  readonly draft: File | undefined;
}
