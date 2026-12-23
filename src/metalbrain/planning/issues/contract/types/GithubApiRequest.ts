import type { GithubApiField } from "#metalbrain/planning/issues/contract/types/GithubApiField.ts";

/**
 * A `gh api` request parsed from the words following `gh api`.
 */
export interface GithubApiRequest {
  /**
   * The requested path, without its leading `/` or query.
   */
  readonly endpoint: string;
  readonly method: string;
  readonly fields: ReadonlyMap<string, GithubApiField>;
  /**
   * Whether `--input` sends a request body no field holds.
   */
  readonly input: boolean;
  /**
   * The request as a refusal or finding names it, such as
   * `gh api -X PATCH repos/o/r/issues/12`.
   */
  readonly label: string;
}
