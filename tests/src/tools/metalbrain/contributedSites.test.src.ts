import { expect, test } from "vitest";

import { loadConfig } from "#project/config";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { syncClaudeSettings } from "#tools/metalbrain/claude/setup/syncClaudeSettings.ts";
import { listContributingPackages } from "#tools/metalbrain/operations/listContributingPackages.ts";

const registry = "registry.npmjs.org";
const shopifyDocs = "shopify.dev";
const github = ["api.github.com", "github.com"];

const listed = "@fixtures/docs";

const listedFiles = {
  [`node_modules/${listed}/package.json`]: JSON.stringify({
    name: listed,
    type: "module",
    exports: { "./agents": "./agents.js" },
  }),
  [`node_modules/${listed}/agents.js`]: `export default {
  sites: {
    version: "1.0",
    entries: [
      { package: "${listed}", name: "docs", hosts: ["docs.example.com"] },
      { package: "${listed}", name: "api", hosts: ["api.example.com"] },
    ],
  },
};`,
};

async function listAllowedSites({
  extensions = "[]",
  dependencies = {},
  files = {},
}: {
  extensions?: string;
  dependencies?: Record<string, string>;
  files?: Record<string, string>;
}): Promise<readonly string[]> {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": JSON.stringify({ type: "module", dependencies }),
      ".config/engrenage.mjs": `export default { agents: { preferred: ["claude"] }, extensions: ${extensions} };`,
      ".claude/settings.json": "{}",
      ...files,
    }),
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await syncClaudeSettings(config);

  const settings = await config.context.filesystem.read(
    ".claude/settings.json",
  );

  return JSON.parse(settings ?? "").sandbox.network.allowedDomains.toSorted();
}

test("a project not using Shopify is allowed npm's registry and GitHub alone", async () => {
  expect(await listAllowedSites({})).toEqual([...github, registry]);
});

test.each(["@shopify/cli", "@shopify/prettier-plugin-liquid"])(
  "a project installing %s is allowed Shopify's docs",
  async (name) => {
    expect(
      await listAllowedSites({
        dependencies: { [name]: "*" },
      }),
    ).toEqual([...github, registry, shopifyDocs]);
  },
);

test("a listed package contributes its sites", async () => {
  expect(
    await listAllowedSites({
      extensions: `["${listed}"]`,
      files: listedFiles,
    }),
  ).toEqual([
    "api.example.com",
    "api.github.com",
    "docs.example.com",
    "github.com",
    registry,
  ]);
});

test("a project declines a contributor's sites, or one of its entries", async () => {
  expect(
    await listAllowedSites({
      extensions: `{
  "tools/pnpm": { "agents.sites": false },
  "@auaust/metalbrain/github": false,
  "${listed}": { "agents.sites": { docs: false } },
}`,
      files: listedFiles,
    }),
  ).toEqual(["api.example.com"]);
});

test("sites an extension stated inline contributes are refused", async () => {
  await expect(
    listAllowedSites({
      extensions: `[{ name: "own", contributes: { "agents.sites": [{ package: "own", name: "docs", hosts: ["docs.example.com"] }] } }]`,
    }),
  ).rejects.toThrow(
    'states the extension "own" inline with agent instructions, sites or logs',
  );
});

test("a metalbrain lacking the slot loads, and is sent no choice of sites", async () => {
  const name = "@auaust/metalbrain";

  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      type: "module",
      devDependencies: { [name]: "*" },
    }),
    ".config/engrenage.mjs": `export default { extensions: { "tools/pnpm": { "agents.sites": false } } };`,
    [`node_modules/${name}/package.json`]: JSON.stringify({
      name,
      version: "0.6.5",
      type: "module",
      exports: { "./hosting/v1": "./hosting.js" },
    }),
    [`node_modules/${name}/hosting.js`]: `export const getContributionSlots = async () => ({
  "agents.instructions": { version: "2.1", nameScope: "kind", package: { name: "${name}", version: "0.6.5" } },
});`,
  });

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  expect(await listContributingPackages(config)).toEqual({
    "@auaust/engrenage": expect.not.objectContaining({
      "agents.sites": expect.anything(),
    }),
  });
});
