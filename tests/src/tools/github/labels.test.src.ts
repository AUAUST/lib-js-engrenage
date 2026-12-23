import { afterEach, describe, expect, test, vi } from "vitest";

import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createTestGithubClient } from "#tests/helpers/createTestGithubClient.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";
import { pruneLabels } from "#tools/github/operations/pruneLabels.ts";
import { syncLabels } from "#tools/github/operations/syncLabels.ts";
import { diffLabels } from "#tools/github/utils/diffLabels.ts";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";

const client = await createTestGithubClient();

const color = "f1f3f6";

function createLabelsProject(labels: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@o/b",
      repository: "github:o/b",
    }),
  });

  return createProjectConfig({
    root: project.root,
    raw: {
      github: { labels },
    },
    configFile: undefined,
  });
}

async function loadLabelsProject(
  config: ReturnType<typeof createLabelsProject>,
) {
  return [config, await loadPlanningHost(config)] as const;
}

function stubFetch() {
  const fetch = vi.fn((_url: string, init?: RequestInit) => {
    const body = init?.method === undefined || init.method === "GET"
      ? [
          {
            id: 1,
            node_id: "LA_1",
            name: "cli",
            description: "Commands.",
            color,
          },
        ]
      : {};

    return respondJson(body);
  });

  vi.stubGlobal("fetch", fetch);

  return fetch;
}

function methods(fetch: ReturnType<typeof stubFetch>) {
  return fetch.mock.calls.map(([, init]) => {
    return init?.method ?? "GET";
  });
}

describe("diffLabels", () => {
  test("sorts labels into create, update and extra, comparing colors without case", () => {
    expect(
      diffLabels(
        {
          New: { description: "New.", color },
          CLI: { description: "Commands.", color },
          Same: { description: "Same.", color },
        },
        [
          {
            name: "cli",
            description: "Commands.",
            color,
          },
          {
            name: "Same",
            description: "Same.",
            color: "F1F3F6",
          },
          {
            name: "old",
            description: null,
            color,
          },
        ],
      ),
    ).toEqual({
      create: [
        {
          name: "New",
          description: "New.",
          color,
        },
      ],
      update: [
        {
          name: "CLI",
          description: "Commands.",
          color,
          current: "cli",
        },
      ],
      extra: ["old"],
    });
  });
});

describe("syncLabels", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("sends no write with check", async () => {
    const fetch = stubFetch();

    await syncLabels(
      ...(await loadLabelsProject(createLabelsProject({ CLI: "Commands." }))),
      client,
      {
        check: true,
      },
    );

    expect(methods(fetch)).toEqual(["GET"]);
  });

  test("creates and renames without deleting", async () => {
    const fetch = stubFetch();

    const { refreshed } = await syncLabels(
      ...(await loadLabelsProject(
        createLabelsProject({ CLI: "Commands.", New: "New." }),
      )),
      client,
      { check: false },
    );

    expect(methods(fetch).sort()).toEqual(["GET", "PATCH", "POST"]);

    expect(refreshed).toBe(false);
  });

  test("rejects label names differing only by case before any request", async () => {
    const fetch = stubFetch();

    await expect(
      loadLabelsProject(
        createLabelsProject({ CLI: "Commands.", cli: "Commands." }),
      ).then((project) => syncLabels(...project, client, { check: true })),
    ).rejects.toThrow("Label names must differ beyond case");

    expect(fetch).not.toHaveBeenCalled();
  });

  test("rejects an empty github.labels before any request", async () => {
    const fetch = stubFetch();

    await expect(
      syncLabels(
        ...(await loadLabelsProject(createLabelsProject({}))),
        client,
        { check: true },
      ),
    ).rejects.toThrow("github.labels is empty");

    await expect(
      pruneLabels(
        ...(await loadLabelsProject(createLabelsProject({}))),
        client,
      ),
    ).rejects.toThrow("github.labels is empty");

    expect(fetch).not.toHaveBeenCalled();
  });
});
