/**
 * A local commit by the issues its message closes or advances, each as
 * `<owner>/<repo>#<n>`.
 */
export interface AgentCommit {
  readonly hash: string;
  /**
   * The author date, in ISO 8601.
   */
  readonly authored: string;
  readonly closes: readonly string[];
  readonly towards: readonly string[];
}
