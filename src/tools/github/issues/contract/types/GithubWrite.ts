import type { GithubBodySource } from "#tools/github/issues/contract/types/GithubBodySource";

/**
 * A `gh issue create`, `edit` or `comment` call parsed from a shell command,
 * each optional field `undefined` when the command omits it or the parser
 * cannot read it.
 */
export interface GithubWrite {
  readonly action: "create" | "edit" | "comment";
  /**
   * Always `undefined` for `create`.
   */
  readonly number?: number | undefined;
  readonly repository?: string | undefined;
  readonly title?: string | undefined;
  readonly body?: GithubBodySource | undefined;
}
