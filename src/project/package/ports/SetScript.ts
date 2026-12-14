/**
 * A script a script set resolves.
 *
 * @experimental
 */
export interface SetScript {
  /**
   * Name of the `package.json` script, run as `<runner> <script>`.
   */
  readonly script: string;
  /**
   * What the script comes from, named in errors, such as the file of the
   * program it runs.
   */
  readonly origin: string;
}
