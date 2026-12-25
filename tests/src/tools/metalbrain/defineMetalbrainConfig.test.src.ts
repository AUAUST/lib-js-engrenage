import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { loadFragmentRenderer, loadHostedSource } from "#metalbrain/commands";
import { loadConfig } from "#metalbrain/config";
import { loadConfig as loadProjectConfig } from "#project/config";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { renderHostedConfig } from "#tests/helpers/renderHostedConfig.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

const repositoryRoot = fileURLToPath(new URL("../../../..", import.meta.url));

function createProject(engrenageConfig: string, options?: string) {
  const project = createTemporaryProject({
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
    ".config/metalbrain.mjs": renderHostedConfig(options),
  });

  runGit(project.root, "init");

  linkPackage(
    "@auaust/engrenage",
    project.resolve("node_modules/@auaust/engrenage"),
  );

  return project;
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

    const own = createProjectSource(config);

    const marker = "<!-- @changesets -->\n<!-- @end -->\n";

    const [rendered, expected] = await Promise.all(
      [hosted, own].map(async (source) => {
        const renderer = await loadFragmentRenderer(source);

        return renderer.render(marker, "rules/changesets.md");
      }),
    );

    expect(rendered).toBe(expected);
    expect(rendered).toContain("| Verb | Change |");

    for (const name of [
      "listLocalFiles",
      "locateCache",
      "listDirectives",
      "listDeniedPermissions",
    ] as const) {
      expect(await hosted.host[name]?.("x" as never)).toEqual(
        await own.host[name]?.("x" as never),
      );
    }

    const [
      github,
      ownGithub,
    ] = await Promise.all([hosted.loadGithub(), own.loadGithub()]);

    expect(github.repository).toBe(ownGithub.repository);
    expect(github.planning).toBe(ownGithub.planning);
    expect(await github.repositories()).toEqual(await ownGithub.repositories());
    expect(await hosted.loadCodeFiles()).toEqual(await own.loadCodeFiles());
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
