type Parameters = Readonly<Record<string, unknown>>;

/**
 * An authenticated client of GitHub's API, whose answers callers validate.
 */
export interface GithubClient {
  /**
   * Sends one REST request, `route` being its method and URL template.
   */
  request(
    route: string,
    parameters?: Parameters,
  ): Promise<{
    readonly status: number;
    readonly headers: Readonly<Record<string, string | number | undefined>>;
    readonly data: unknown;
  }>;
  /**
   * Sends one GraphQL request and gives its `data`.
   */
  graphql(query: string, variables?: Parameters): Promise<unknown>;
  /**
   * Gives the items of every page of a REST list.
   */
  paginate(route: string, parameters?: Parameters): Promise<unknown[]>;
}
