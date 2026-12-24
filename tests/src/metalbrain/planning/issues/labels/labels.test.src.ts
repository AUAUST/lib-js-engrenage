import { afterEach, describe, expect, test, vi } from "vitest";

import { pruneLabels } from "#metalbrain/planning/issues/labels/operations/pruneLabels.ts";
import { syncLabels } from "#metalbrain/planning/issues/labels/operations/syncLabels.ts";
import { diffLabels } from "#metalbrain/planning/issues/labels/utils/diffLabels.ts";
import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createTestGithubClient } from "#tests/helpers/createTestGithubClient.ts";
import { respondJson } from "#tests/helpers/respondJson.ts";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";

const client = await createTestGithubClient();

const color = "f1f3f6";

async function loadLabelsProject(labels: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@o/b",
      repository: "github:o/b",
    }),
  });

  const config = createProjectConfig({
    root: project.root,
    raw: {
      github: { labels },
    },
    configFile: undefined,
  });

  const { labels: declared } = await config.resolve("github");

  return [await loadPlanningHost(config), client, declared] as const;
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

    await syncLabels(...(await loadLabelsProject({ CLI: "Commands." })), {
      check: true,
    });

    expect(methods(fetch)).toEqual(["GET"]);
  });

  test("creates and renames without deleting", async () => {
    const fetch = stubFetch();

    const { refreshed } = await syncLabels(
      ...(await loadLabelsProject({ CLI: "Commands.", New: "New." })),
      { check: false },
    );

    expect(methods(fetch).sort()).toEqual(["GET", "PATCH", "POST"]);

    expect(refreshed).toBe(false);
  });

  test("rejects label names differing only by case before any request", async () => {
    const fetch = stubFetch();

    await expect(
      loadLabelsProject({ CLI: "Commands.", cli: "Commands." }).then(
        (project) => {
          return syncLabels(...project, { check: true });
        },
      ),
    ).rejects.toThrow("Label names must differ beyond case");

    expect(fetch).not.toHaveBeenCalled();
  });

  test("rejects an empty github.labels before any request", async () => {
    const fetch = stubFetch();

    await expect(
      syncLabels(...(await loadLabelsProject({})), { check: true }),
    ).rejects.toThrow("github.labels is empty");

    await expect(pruneLabels(...(await loadLabelsProject({})))).rejects.toThrow(
      "github.labels is empty",
    );

    expect(fetch).not.toHaveBeenCalled();
  });
});
