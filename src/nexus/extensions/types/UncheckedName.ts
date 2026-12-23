/**
 * A name a project's choice states, which only loaded entries can confirm.
 */
export interface UncheckedName {
  /**
   * The extension the choice covers, `*` for all.
   */
  readonly extension: string;
  readonly slot: string;
  readonly name: string;
  /**
   * Where the project states the name, for errors.
   */
  readonly statement: string;
}
