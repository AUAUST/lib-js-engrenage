import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { loadPlanningHost } from "#metalbrain/commands";
import { searchIssues } from "#metalbrain/planning/issues/reads/operations/searchIssues.ts";
import { renderIssueSearch } from "#metalbrain/planning/issues/reads/utils/renderIssueSearch.ts";
import { workflowTimeout } from "#tests/constants.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

const repository = { nameWithOwner: "AUAUST/app" };

let nodes: unknown[];

let variables: Record<string, unknown>[];

beforeEach(() => {
  vi.stubEnv("GH_TOKEN", "t");

  variables = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init: RequestInit) => {
      const request = JSON.parse(String(init.body)) as {
        variables: Record<string, unknown>;
      };

      variables.push(request.variables);

      const page = {
        pageInfo: { hasNextPage: false, endCursor: null },
        nodes,
      };

      return respondJson({
        data: "search" in request.variables
          ? { search: page }
          : {
              repository: { issues: page },
            },
      });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();

  vi.unstubAllGlobals();
});

async function search(query: string | undefined) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@auaust/app",
      type: "module",
    }),
    ".config/metalbrain.mjs": 'export default { github: { repository: "AUAUST/app" } };',
  });

  return renderIssueSearch(
    await searchIssues(
      await loadPlanningHost(await loadOwnSource(project.root)),
      {
        query,
        state: "open",
        short: undefined,
      },
    ),
  );
}

describe("searchIssues", () => {
  test("states that no issue matched", async () => {
    nodes = [];

    expect(await search("cache")).toBe(
      "No open issue of AUAUST/app matched `cache`",
    );

    expect(variables).toEqual([
      { search: "repo:AUAUST/app is:issue is:open cache", after: null },
    ]);
  });

  test("lists open issues, with no gist for an issue without a header line", async () => {
    nodes = [
      {
        number: 11,
        repository,
        title: "Item",
        body: "#10 · Facts: the gist\n\n## Context\n\nc",
        state: "OPEN",
        issueType: {
          name: "Task",
        },
        labels: {
          totalCount: 2,
          nodes: [{ name: "CLI" }, { name: "Tooling" }],
        },
        parent: {
          number: 10,
          repository,
        },
      },
      {
        number: 10,
        repository,
        title: "Plan",
        body: "## Compass\n\nc",
        state: "OPEN",
        issueType: null,
        labels: { totalCount: 0, nodes: [] },
        parent: null,
      },
    ];

    expect(await search(undefined)).toBe(
      [
        "#11 open Task: Item · labels: CLI, Tooling · parent: #10 · gist: the gist",
        "#10 open: Plan",
      ].join("\n"),
    );

    expect(variables).toEqual([
      {
        owner: "AUAUST",
        name: "app",
        states: ["OPEN"],
        after: null,
      },
    ]);
  });
});
