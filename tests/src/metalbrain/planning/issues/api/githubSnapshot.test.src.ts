import { existsSync } from "node:fs";

import { afterEach, describe, expect, test, vi } from "vitest";

import { loadPlanningHost } from "#metalbrain/commands";
import { fetchGithubSnapshot } from "#metalbrain/planning/issues/api/operations/fetchGithubSnapshot.ts";
import { readGithubSnapshot } from "#metalbrain/planning/issues/api/operations/readGithubSnapshot.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createTestGithubClient } from "#tests/helpers/createTestGithubClient.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";

const client = await createTestGithubClient();

const api = "https://api.github.com";

function respond(json: unknown, scopes = "repo, read:org") {
  return respondJson(json, { "x-oauth-scopes": scopes });
}

function label(id: number, name: string) {
  return {
    id,
    node_id: `LA_${id}`,
    name,
    description: `${name} label`,
    color: "f1f3f6",
  };
}

const responses: Record<string, unknown> = {
  [`${api}/repos/o/b`]: {
    id: 2,
    node_id: "R_2",
    owner: { login: "o", type: "Organization" },
  },
  [`${api}/repos/o/a`]: {
    id: 1,
    node_id: "R_1",
    owner: { login: "o", type: "Organization" },
  },
  [`${api}/repos/o/b/labels`]: [label(22, "zeta"), label(21, "alpha")],
  [`${api}/repos/o/a/labels`]: [label(11, "bug")],
  [`${api}/orgs/o/issue-types`]: [
    {
      id: 32,
      node_id: "IT_2",
      name: "Task",
      description: null,
      is_enabled: true,
    },
    {
      id: 31,
      node_id: "IT_1",
      name: "Plan",
      description: "A plan",
      is_enabled: false,
    },
  ],
  [`${api}/orgs/o/issue-fields`]: [
    {
      id: 41,
      node_id: "IF_1",
      name: "Priority",
      description: null,
      data_type: "single_select",
      visibility: "all",
      options: [
        {
          id: 52,
          name: "Low",
          description: null,
        },
        {
          id: 51,
          name: "High",
          description: "Urgent",
        },
      ],
    },
  ],
  [`${api}/graphql`]: {
    data: {
      organization: {
        issueTypes: {
          pageInfo: { hasNextPage: false, endCursor: null },
          nodes: [
            { id: "IT_2", pinnedFields: [{ name: "Priority" }] },
            { id: "IT_1", pinnedFields: [] },
          ],
        },
      },
    },
  },
};

async function createRegistry(github: Readonly<Record<string, unknown>> = {}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@o/b",
    }),
    ".config/metalbrain.mjs": `export default ${JSON.stringify({
      github: {
        repository: "o/b",
        repositories: {
          a: { repository: "o/a", visibility: "public" },
        },
        ...github,
      },
    })};`,
  });

  return { project, source: await loadOwnSource(project.root) };
}

describe("fetchGithubSnapshot", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("snapshots two repositories of one org sorted, with ids, and rewrites nothing on a refetch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => respond(responses[url.replace(/\?.*$/, "")])),
    );

    const { project, source } = await createRegistry();

    await fetchGithubSnapshot(await loadPlanningHost(source), client);

    await source.settleWrites();

    const written = project.read(".config/metalbrain/github.json");

    expect(await readGithubSnapshot(await loadPlanningHost(source))).toEqual({
      repositories: {
        a: {
          repository: "o/a",
          id: 1,
          nodeId: "R_1",
          labels: [
            {
              id: 11,
              nodeId: "LA_11",
              name: "bug",
              description: "bug label",
            },
          ],
        },
        b: {
          repository: "o/b",
          id: 2,
          nodeId: "R_2",
          labels: [
            {
              id: 21,
              nodeId: "LA_21",
              name: "alpha",
              description: "alpha label",
            },
            {
              id: 22,
              nodeId: "LA_22",
              name: "zeta",
              description: "zeta label",
            },
          ],
        },
      },
      organizations: {
        o: {
          types: [
            {
              id: 31,
              nodeId: "IT_1",
              name: "Plan",
              description: "A plan",
              enabled: false,
              pinnedFields: [],
            },
            {
              id: 32,
              nodeId: "IT_2",
              name: "Task",
              description: null,
              enabled: true,
              pinnedFields: ["Priority"],
            },
          ],
          fields: [
            {
              id: 41,
              nodeId: "IF_1",
              name: "Priority",
              description: null,
              dataType: "single_select",
              visibility: "all",
              options: [
                {
                  id: 51,
                  name: "High",
                  description: "Urgent",
                },
                {
                  id: 52,
                  name: "Low",
                  description: null,
                },
              ],
            },
          ],
        },
      },
    });

    await fetchGithubSnapshot(await loadPlanningHost(source), client);

    expect(source.filesystem.changes()).toEqual([]);

    expect(project.read(".config/metalbrain/github.json")).toBe(written);
  });

  test("writes the snapshot while github.planning is false", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => respond(responses[url.replace(/\?.*$/, "")])),
    );

    const { project, source } = await createRegistry({ planning: false });

    await fetchGithubSnapshot(await loadPlanningHost(source), client);

    await source.settleWrites();

    expect(project.read(".config/metalbrain/github.json")).toContain('"o/a"');
  });

  test("fails before any metadata read when a classic token lacks read:org", async () => {
    const fetch = vi.fn((url: string) => {
      return respond(responses[url.replace(/\?.*$/, "")], "repo, gist");
    });

    vi.stubGlobal("fetch", fetch);

    const { source } = await createRegistry();

    await expect(
      fetchGithubSnapshot(await loadPlanningHost(source), client),
    ).rejects.toThrow(
      "lacks the read:org scope: run `gh auth refresh -s read:org`",
    );

    expect(fetch.mock.calls.map(([url]) => url)).toEqual([`${api}/repos/o/b`]);
  });

  test("fails before any request when no repository is registered", async () => {
    const fetch = vi.fn();

    vi.stubGlobal("fetch", fetch);

    const project = createTemporaryProject({
      ".config/metalbrain.mjs": "export default {};",
    });

    const source = await loadOwnSource(project.root);

    await expect(
      fetchGithubSnapshot(await loadPlanningHost(source), client),
    ).rejects.toThrow("add `github.repositories`");

    expect(fetch).not.toHaveBeenCalled();

    expect(existsSync(project.resolve(".config/metalbrain/github.json"))).toBe(
      false,
    );
  });
});
