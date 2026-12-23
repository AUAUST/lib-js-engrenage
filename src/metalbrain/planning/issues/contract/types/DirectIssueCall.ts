/**
 * A direct `gh` call reading or writing issues, parsed from a shell command: the
 * kind of tool command serving it, or `user` for one only the user performs.
 */
export interface DirectIssueCall {
  readonly kind:
    "read" | "search" | "create" | "edit" | "comment" | "close" | "user";
  /**
   * The call as a refusal names it, such as `gh issue view` or
   * `gh api -X PATCH repos/o/r/issues/12`.
   */
  readonly label: string;
  /**
   * The `planning issue read` option serving it.
   */
  readonly option?: "--tree" | "--comments" | undefined;
  /**
   * The `gh issue` form the checks judge, for a call writing a body, title or
   * comment they cannot read.
   */
  readonly judgedForm?:
    "gh issue create" | "gh issue edit" | "gh issue comment" | undefined;
  /**
   * The value of the escape marker prefixed to the call, naming the tool
   * command that failed.
   */
  readonly bypass: string | undefined;
}
