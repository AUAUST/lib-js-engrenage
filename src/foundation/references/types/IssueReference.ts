/**
 * An issue as a reference names it: `repository` is an `<owner>/<repo>` or a
 * registered short name as written, `undefined` for the current repository.
 */
export interface IssueReference {
  readonly kind: "issue";
  readonly repository: string | undefined;
  readonly number: number;
}
