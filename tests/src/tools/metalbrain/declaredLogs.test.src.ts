import { rmSync } from "node:fs";

import { expect, test } from "vitest";

import { loadConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

const listed = "@fixtures/logs";

const logs = JSON.stringify([
  {
    kind: "observation",
    name: "incidents",
    prefix: "IN",
    purpose: "Outages.",
  },
  {
    kind: "work",
    name: "chores",
    prefix: "CH",
    purpose: "Upkeep.",
  },
]);

function createProject({
  preferred = [],
  extensions = "[]",
  options,
}: {
  preferred?: readonly string[];
  extensions?: string;
  options?: string;
} = {}) {
  return hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/engrenage.mjs": `export default { agents: { preferred: ${JSON.stringify(preferred)} }, extensions: ${extensions} };`,
      [`node_modules/${listed}/package.json`]: JSON.stringify({
        name: listed,
        type: "module",
        exports: { "./agents": "./agents.js" },
      }),
      [`node_modules/${listed}/agents.js`]: `export default { logs: { version: "1.0", entries: ${logs} } };`,
    }),
    options,
  );
}

async function locateLogs({
  root,
}: ReturnType<typeof createProject>): Promise<readonly string[]> {
  const resources = await (await loadConfig(root)).resolve("resources");

  const location = resources.get("agents.logs")?.location;

  return location !== undefined && "globs" in location ? location.globs : [];
}

const incidents = expect.stringContaining("incidents");
const chores = expect.stringContaining("chores");

test.each([
  ["its metalbrain config declares", { options: `{ logs: ${logs} }` }],
  ["a package it lists declares", { extensions: `["${listed}"]` }],
])(
  "a project's agent records include the logs %s, whether or not it prefers an agent",
  async (_, stated) => {
    for (const preferred of [[], ["claude"]]) {
      expect(await locateLogs(createProject({ ...stated, preferred }))).toEqual(
        expect.arrayContaining([incidents, chores]),
      );
    }
  },
);

test("a project declines one of the logs a listed package declares", async () => {
  const globs = await locateLogs(
    createProject({
      extensions: `{ "${listed}": { "agents.logs": { chores: false } } }`,
    }),
  );

  expect(globs).toContainEqual(incidents);
  expect(globs).not.toContainEqual(chores);
});

test("a project without metalbrain's config keeps metalbrain's own logs", async () => {
  const unconfigured = createProject();

  rmSync(unconfigured.resolve(".config/metalbrain.mjs"));

  expect(await locateLogs(unconfigured)).toEqual(
    await locateLogs(createProject()),
  );
});
