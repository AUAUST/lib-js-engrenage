import { afterEach, describe, expect, test, vi } from "vitest";

import { createTestGithubClient } from "#tests/helpers/createTestGithubClient.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";

const client = await createTestGithubClient();

function stubFetch(json: unknown) {
  const fetch = vi.fn((_url: string, _init: RequestInit) => respondJson(json));

  vi.stubGlobal("fetch", fetch);

  return fetch;
}

function sentVersions(fetch: ReturnType<typeof stubFetch>) {
  return fetch.mock.calls.map(([, init]) => {
    return new Headers(init.headers).get("x-github-api-version");
  });
}

describe("createGithubClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("writes issues on the REST API version without the 2028 sunset", async () => {
    const fetch = stubFetch({ number: 1 });

    await client.request("POST /repos/{owner}/{repo}/issues", {
      owner: "o",
      repo: "r",
      title: "t",
    });

    await client.request("PATCH /repos/{owner}/{repo}/issues/{issue_number}", {
      owner: "o",
      repo: "r",
      issue_number: 1,
      body: "b",
    });

    expect(sentVersions(fetch)).toEqual(["2026-03-10", "2026-03-10"]);
  });

  test("keeps the version on paginated reads", async () => {
    const fetch = stubFetch([]);

    await client.paginate("GET /repos/{owner}/{repo}/labels", {
      owner: "o",
      repo: "r",
    });

    expect(sentVersions(fetch)).toEqual(["2026-03-10"]);
  });
});
