import { Octokit } from "@octokit/core";
import { paginateRest } from "@octokit/plugin-paginate-rest";
import { RequestError } from "@octokit/request-error";

import { githubApiVersion } from "#metalbrain/planning/issues/api/constants";
import { resolveGithubToken } from "#metalbrain/planning/issues/api/operations/resolveGithubToken.ts";
import type { GithubClient } from "#metalbrain/planning/issues/api/types";

const PaginatingOctokit = Octokit.plugin(paginateRest);

export async function createGithubClient(): Promise<GithubClient> {
  const client = new PaginatingOctokit({ auth: await resolveGithubToken() });

  client.hook.before("request", (options) => {
    options.headers["x-github-api-version"] = githubApiVersion;
  });

  client.hook.error("request", (error, { method }) => {
    if (!(error instanceof RequestError)) {
      throw error;
    }

    throw new RequestError(
      `GitHub request ${method} ${error.request.url} failed with ${error.status}: ${error.message}`,
      error.status,
      { request: error.request, response: error.response },
    );
  });

  return client;
}
