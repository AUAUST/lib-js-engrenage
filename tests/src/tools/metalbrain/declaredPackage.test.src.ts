import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";

const surface = "./hosting/v1";

function createProject(exports: Readonly<Record<string, string>>) {
  function renderManifest(manifest: object) {
    return JSON.stringify({
      name: "@auaust/metalbrain",
      version: "1.2.3",
      type: "module",
      ...manifest,
    });
  }

  return createTemporaryProject({
    "package.json": renderManifest({
      exports: { [surface]: "./own.js" },
      devDependencies: { "@auaust/metalbrain": "^1.0.0" },
    }),
    "own.js": 'export const listAgents = async () => ["own source"];',
    "node_modules/@auaust/metalbrain/package.json": renderManifest({ exports }),
    "node_modules/@auaust/metalbrain/release.js": 'export const listAgents = async () => ["release"];',
  });
}

test("the package's own repository loads the release it declares, not its source", async () => {
  const { root } = createProject({ [surface]: "./release.js" });

  const { listAgents } = await loadMetalbrain(root, ["listAgents"]);

  await expect(listAgents()).resolves.toEqual(["release"]);
});

test.each([
  [
    "without the entry",
    { "./commands": "./release.js" },
    ["listAgents"],
    "offers no version of hosting, asked for v1: update @auaust/metalbrain",
  ],
  [
    "lacking a function",
    { [surface]: "./release.js" },
    ["listAgents", "openProject"],
    "lacks openProject in hosting/v1: update @auaust/metalbrain",
  ],
  [
    "with a later version alone",
    { "./hosting/v2": "./release.js" },
    ["listAgents"],
    "offers hosting as v2, asked for v1: update the package asking for v1, @auaust/engrenage",
  ],
] as const)(
  "beside a metalbrain %s, names the package to update",
  async (_, exports, names, message) => {
    const { root } = createProject({ ...exports });

    await expect(loadMetalbrain(root, names)).rejects.toThrow(
      `@auaust/metalbrain 1.2.3, found in ${root}/node_modules/@auaust/metalbrain, ${message}`,
    );
  },
);
