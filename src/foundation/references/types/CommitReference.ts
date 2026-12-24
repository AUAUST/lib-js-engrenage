import type { IssueReference } from "#foundation/references/types/IssueReference.ts";

/**
 * An issue a commit message closes or advances, its `repository` `undefined`
 * for the commit's own.
 */
export interface CommitReference {
  readonly relation: "closes" | "towards";
  readonly issue: IssueReference;
}
