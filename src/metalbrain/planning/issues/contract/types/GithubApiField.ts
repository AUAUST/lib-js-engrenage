/**
 * A field of a `gh api` request, from `-f`/`--raw-field` or `-F`/`--field`.
 */
export interface GithubApiField {
  /**
   * The value's text when `literal`, otherwise its source.
   */
  readonly value: string;
  readonly literal: boolean;
  /**
   * Whether `-F`/`--field` passed it, which sends the content of the file a
   * `@<file>` value names, standard input for `@-`.
   */
  readonly typed: boolean;
}
