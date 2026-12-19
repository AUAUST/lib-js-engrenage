/**
 * A new issue's draft as a reference names it: `stem` is its `new-<slug>` and
 * `repository` a registered short name, `undefined` for the current repository.
 */
export interface DraftReference {
  readonly kind: "draft";
  readonly repository: string | undefined;
  readonly stem: string;
}
