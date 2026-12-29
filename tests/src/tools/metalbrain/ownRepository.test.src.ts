import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { listAgentReferenceFiles } from "#tools/metalbrain";
import { checkAgentFiles } from "#tools/metalbrain/integration";

const metalbrain = "@auaust/metalbrain";

function renderHosting(copy: string) {
  return `const opened = new WeakSet();

function read(project) {
  if (!opened.has(project)) {
    throw new TypeError("project of another copy");
  }
}

export async function openProject(root) {
  const project = { root };

  opened.add(project);

  return project;
}

export async function listReferenceFiles(project) {
  read(project);

  return ["${copy}.md"];
}

export async function checkProject(project) {
  read(project);

  return [{ check: "${copy}", error: "failed" }];
}

export async function listGeneratedRules(project) {
  read(project);

  return ["${copy}/*.md"];
}

export const listAgents = async () => [{ name: "claude", shellVariable: "${copy}" }];
export const listFiles = async () => [];
export const getContributionSlots = async () => ({ "agents.instructions": { version: "2.0" } });
`;
}

async function load({
  name = metalbrain,
  hosting = renderHosting("source"),
  exposed = "./hosting/v1",
} = {}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name,
      type: "module",
      devDependencies: { [metalbrain]: "*" },
    }),
    ".config/engrenage.mjs": `export default {
      agents: { preferred: ["claude"] },
      src: { exports: { "${exposed}": "src/hosting.ts" } },
    };`,
    "src/hosting.ts": hosting,
    "node_modules/@auaust/metalbrain/package.json": JSON.stringify({
      name: metalbrain,
      version: "1.2.3",
      type: "module",
      exports: { "./hosting/v1": "./release.js" },
    }),
    "node_modules/@auaust/metalbrain/release.js": renderHosting("release"),
  });

  return loadConfig(project.root, { reporter: createTestReporter() });
}

test.each([
  { name: metalbrain, copy: "source" },
  { name: "@acme/fixture", copy: "release" },
])(
  "the agent files of $name are read and checked by metalbrain's $copy",
  async ({ name, copy }) => {
    const config = await load({ name });

    await expect(listAgentReferenceFiles(config)).resolves.toContain(
      `${copy}.md`,
    );

    await expect(checkAgentFiles(config)).rejects.toThrow(`${copy}: failed`);
  },
);

test("an unfinished edit of metalbrain's source fails its sync, not what its hooks load", async () => {
  const config = await load({ hosting: "export const = ;" });

  const resources = await config.resolve("resources");

  expect(resources.get("agents.generatedRules")?.location).toEqual({
    globs: ["release/*.md"],
  });

  await expect(checkAgentFiles(config)).rejects.toThrow(
    /Cannot load .*src\/hosting\.ts/u,
  );
});

test("metalbrain's source exposing no functions engrenage calls is refused", async () => {
  const config = await load({ exposed: "./other" });

  await expect(checkAgentFiles(config)).rejects.toThrow(
    'its source exposes no "hosting/v1"',
  );
});
