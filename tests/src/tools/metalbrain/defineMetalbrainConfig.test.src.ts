import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { expect, test } from "vitest";

import { toPromise } from "@auaust/toolkit/async";

import { loadConfig } from "#project/config";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
import { loadCodeFiles } from "#tools/metalbrain/operations/loadCodeFiles.ts";
import type { createHookGuards } from "#tools/metalbrain/adapters/createHookGuards.ts";

const repositoryRoot = fileURLToPath(new URL("../../../..", import.meta.url));

function createProject(engrenageConfig: string, options?: string) {
  return hostMetalbrain(
    createHostedProject(
      {
        "package.json": JSON.stringify({
          name: "@acme/fixture",
          repository: "github:acme/fixture",
          devDependencies: { "@changesets/cli": "*" },
        }),
        "node_modules/@changesets/cli/package.json": JSON.stringify({
          name: "@changesets/cli",
          version: "2.0.0",
        }),
        ".config/engrenage.mjs": `export default ${engrenageConfig};\n`,
      },
      options,
    ),
  );
}

/**
 * What the definer states beside the options it is given.
 */
interface OwnConfig {
  extensions(): Promise<unknown>;
  codeFiles(): Promise<unknown>;
  github(): Promise<unknown>;
  preferred(): Promise<unknown>;
  readonly host: ReturnType<typeof createHostFunctions> &
    ReturnType<typeof createHookGuards> & { readonly package: string };
}

async function loadOwnConfig(root: string, file = "metalbrain.mjs") {
  const module = await import(pathToFileURL(join(root, ".config", file)).href);

  return module.default as OwnConfig;
}

test("leaving out one built-in extension's instructions leaves out only them", async () => {
  const { root } = createProject(
    '{ extensions: { "@auaust/metalbrain": { "agents.instructions": { "*": false } } } }',
  );

  const { extensions } = await loadOwnConfig(root);

  const listed = await extensions();

  expect(listed).toMatchObject({
    "@auaust/engrenage": {
      "agents.instructions": expect.objectContaining({
        "section/environment": false,
      }),
    },
  });

  expect(listed).not.toHaveProperty([
    "@auaust/engrenage",
    "agents.instructions",
    "rule/structure",
  ]);
});

test("from another directory, the host's answers are as on engrenage's config", async () => {
  const { root } = createProject("{ agents: { preferred: ['claude'] } }");

  const config = await loadConfig(root);

  const { host, codeFiles, github } = await loadOwnConfig(root);

  const own = createHostFunctions(() => toPromise(config));

  expect(await host.locateCache("x")).toEqual(await own.locateCache("x"));

  expect(await codeFiles()).toEqual(await loadCodeFiles(config));
  expect(await github()).toMatchObject({ repository: "acme/fixture" });
});

test("a metalbrain option left in the engrenage config fails, but never the shell guards", async () => {
  const {
    root,
  } = createProject('{ agents: { compass: "Old." }, github: { labels: {} } }');

  const { host, preferred } = await loadOwnConfig(root);

  expect(await host.findGateBypass("git commit --no-verify")).toBeDefined();
  expect(await host.listBinaryTraps()).toHaveLength(1);

  await expect(preferred()).rejects.toThrow(
    /Unknown key "(?:compass|labels)".*\.config\/metalbrain\.ts/u,
  );
});

test("a package listing itself is read from its source, any other as installed", async () => {
  const { host } = await loadOwnConfig(repositoryRoot, "metalbrain.ts");

  expect(await host.locateExport("@auaust/engrenage", "agents")).toBe(
    fileURLToPath(
      new URL(
        "../../../../src/tools/metalbrain/agents/entry.ts",
        import.meta.url,
      ),
    ),
  );

  expect(await host.locateExport("@auaust/toolkit", "agents")).toBeUndefined();
});

test("messages name where the project sets an option its engrenage config states", async () => {
  const { host } = await loadOwnConfig(createProject("{}").root);

  expect(host.describeOption("preferred")).toBe(
    "`agents.preferred` in the engrenage config",
  );

  expect(host.describeOption("compass")).toBeUndefined();
});

test("metalbrain is told engrenage is the package to update", async () => {
  const { host } = await loadOwnConfig(createProject("{}").root);

  expect(host.package).toBe("@auaust/engrenage");
});
