import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import {
  loadFragmentRenderer,
  loadHostedSource,
} from "@auaust/metalbrain/commands";
import { loadConfig } from "@auaust/metalbrain/config";

import { loadConfig as loadProjectConfig } from "#project/config";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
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

async function loadSource(project: ReturnType<typeof createProject>) {
  const config = await loadProjectConfig(project.root);

  const { reporter, filesystem } = config.context;

  const hosted = await loadHostedSource(project.root, {
    reporter,
    filesystem,
  });

  if (hosted === undefined) {
    throw new Error("The project has no metalbrain config");
  }

  return { config, hosted };
}

test(
  "leaving out one built-in extension's instructions leaves out only them",
  { timeout: binaryTimeout },
  async () => {
    const project = createProject(
      '{ extensions: { "@auaust/metalbrain": { "agents.instructions": { "*": false } } } }',
    );

    const { hosted } = await loadSource(project);

    const { instructions } = await hosted.loadContributions();

    const activeOf = (name: string) => {
      return instructions.find(({ entry }) => entry.name === name)?.active;
    };

    expect(activeOf("changesets")).toBe(false);
    expect(activeOf("environment")).toBe(false);
    expect(activeOf("structure")).toBe(true);
  },
);

test(
  "from another directory, the changesets rule and the host's answers are as on engrenage's config",
  { timeout: binaryTimeout },
  async () => {
    const project = createProject(
      "{ agents: { preferred: ['claude'] } }",
      '{ compass: "Test." }',
    );

    const { config, hosted } = await loadSource(project);

    const own = createHostFunctions(() => Promise.resolve(config));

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
  },
);

test(
  "a metalbrain option left in the engrenage config fails, but never the shell guards",
  { timeout: binaryTimeout },
  async () => {
    const project = createProject(
      '{ agents: { compass: "Old." }, github: { labels: {} } }',
    );

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const guards = await config?.loadHost();

    expect(
      await guards?.findGateBypass?.("git commit --no-verify"),
    ).toBeDefined();

    expect(await guards?.listBinaryTraps?.()).toHaveLength(1);

    await expect(config?.loadAgents()).rejects.toThrow(
      "`agents.compass`, now `compass`; `github.labels`, now `github.labels`",
    );
  },
);

test(
  "a package listing itself is read from its source, any other as installed",
  { timeout: binaryTimeout },
  async () => {
    const config = await loadConfig(repositoryRoot, {
      reporter: createTestReporter(),
    });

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
  },
);
