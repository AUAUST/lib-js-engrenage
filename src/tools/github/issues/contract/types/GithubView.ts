/**
 * A `gh issue view` call parsed from a shell command, each optional field
 * `undefined` when the command omits it or the parser cannot read it.
 */
export interface GithubView {
  readonly number?: number | undefined;
  readonly repository?: string | undefined;
  /**
   * The `--json` fields, `undefined` for the default view.
   */
  readonly fields?: readonly string[] | undefined;
  readonly comments: boolean;
}
