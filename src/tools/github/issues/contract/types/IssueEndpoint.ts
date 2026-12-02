/**
 * A REST path under `repos/<owner>/<repo>/issues`.
 */
export interface IssueEndpoint {
  /**
   * `<owner>/<repo>`, or `undefined` for the `{owner}/{repo}` placeholders `gh`
   * fills with the current repository.
   */
  readonly repository: string | undefined;
  /**
   * The segments following `issues`.
   */
  readonly path: readonly string[];
}
