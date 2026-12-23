import type { GithubBodySource } from "#metalbrain/planning/issues/contract/types/GithubBodySource.ts";

/**
 * A `gh issue create`, `edit` or `comment` call, or a `gh api` REST request
 * writing their text, each optional field `undefined` when omitted or unreadable.
 */
export interface GithubWrite {
  readonly action: "create" | "edit" | "comment";
  /**
   * The call as a finding names it, such as `gh issue edit 12` or
   * `gh api -X PATCH repos/o/r/issues/comments/9`.
   */
  readonly label: string;
  /**
   * Always `undefined` for `create` and for a comment edited by its id.
   */
  readonly number?: number | undefined;
  readonly repository?: string | undefined;
  readonly title?: string | undefined;
  readonly body?: GithubBodySource | undefined;
}
