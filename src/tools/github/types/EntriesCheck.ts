/**
 * The check a library's build job runs: importing each of `entries`, by specifier,
 * on the Node version `node`, the lowest its `engines.node` accepts.
 */
export interface EntriesCheck {
  readonly node: string;
  readonly entries: readonly string[];
}
