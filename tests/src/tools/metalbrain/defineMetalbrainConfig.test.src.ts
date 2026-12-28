import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { loadFragmentRenderer } from "@auaust/metalbrain/commands";
import { loadConfig } from "@auaust/metalbrain/config";
import { find } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { loadConfig as loadProjectConfig } from "#project/config";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";
import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";
import { loadCodeFiles } from "#tools/metalbrain/operations/loadCodeFiles.ts";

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

async function loadSource({ root }: ReturnType<typeof createProject>) {
  return {
    config: await loadProjectConfig(root),
    hosted: await loadOwnSource(root),
  };
}

test("leaving out one built-in extension's instructions leaves out only them", async () => {
  const project = createProject(
    '{ extensions: { "@auaust/metalbrain": { "agents.instructions": { "*": false } } } }',
  );

  const { hosted } = await loadSource(project);

  const { instructions } = await hosted.loadContributions();

  const activeOf = (name: string) => {
    return find(instructions, ({ entry }) => entry.name === name)?.active;
  };

  expect(activeOf("changesets")).toBe(false);
  expect(activeOf("environment")).toBe(false);
  expect(activeOf("structure")).toBe(true);
});

test("from another directory, the changesets rule and the host's answers are as on engrenage's config", async () => {
  const project = createProject(
    "{ agents: { preferred: ['claude'] } }",
    '{ compass: "Test." }',
  );

  const { config, hosted } = await loadSource(project);

  const own = createHostFunctions(() => toPromise(config));

  const marker = "<!-- @changesets -->\n<!-- @end -->\n";

  const renderer = await loadFragmentRenderer(hosted);

  expect(await renderer.render(marker, "rules/changesets.md")).toContain(
    "| Verb | Change |",
  );

  for (const name of [
    "listLocalFiles",
    "locateCache",
    "listDirectives",
    "listDeniedPermissions",
  ] as const) {
    expect(await hosted.host[name]?.("x" as never)).toEqual(
      await own[name]("x" as never),
    );
  }

  const github = await hosted.loadGithub();

  expect(github.repository).toBe("acme/fixture");
  expect(github.planning).toBe(true);
  expect(await hosted.loadCodeFiles()).toEqual(await loadCodeFiles(config));
});

test("a metalbrain option left in the engrenage config fails, but never the shell guards", async () => {
  const project = createProject(
    '{ agents: { compass: "Old." }, github: { labels: {} } }',
  );

  const config = await loadConfig(project.root);

  const guards = await config?.loadHost();

  expect(
    await guards?.findGateBypass?.("git commit --no-verify"),
  ).toBeDefined();

  expect(await guards?.listBinaryTraps?.()).toHaveLength(1);

  await expect(config?.loadAgents()).rejects.toThrow(
    /Unknown key "(?:compass|labels)".*\.config\/metalbrain\.ts/u,
  );
});

test("a package listing itself is read from its source, any other as installed", async () => {
  const config = await loadConfig(repositoryRoot);

  const host = await config?.loadHost();

  expect(await host?.locateExport?.("@auaust/engrenage", "agents")).toBe(
    fileURLToPath(
      new URL(
        "../../../../src/tools/metalbrain/agents/entry.ts",
        import.meta.url,
      ),
    ),
  );

  expect(
    await host?.locateExport?.("@auaust/toolkit", "agents"),
  ).toBeUndefined();
});

test("messages name where the project sets an option, whichever config holds it", async () => {
  const { hosted } = await loadSource(createProject("{}"));

  expect(hosted.describeOption("preferred")).toBe(
    "`agents.preferred` in the engrenage config",
  );

  expect(hosted.describeOption("github.repository")).toBe(
    "`repository` in `package.json`",
  );

  expect(hosted.describeOption("compass")).toMatch(
    /^`compass` in `.*metalbrain\.[a-z]+`$/v,
  );
});
