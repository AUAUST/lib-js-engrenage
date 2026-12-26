import { pathToFileURL } from "node:url";

import { describe, expect, test } from "vitest";

import { loadInstructionRegistry } from "#metalbrain/commands";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { Resolver } from "#foundation/options";
import type { ConfigContext } from "#project/config/types";

function createConfig({
  planning,
  extensions = [],
}: {
  planning?: boolean;
  extensions?: readonly unknown[];
}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "app",
      type: "module",
    }),
  });

  return createProjectConfig({
    root: project.root,
    raw: {
      extensions,
      agents: { preferred: ["claude"] },
      ...(planning === undefined
        ? {}
        : {
            github: { planning },
          }),
    },
    configFile: undefined,
    reporter: createTestReporter(),
  });
}

async function describePlanning(repository: string, options?: string) {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": JSON.stringify({
        name: "app",
        type: "module",
        repository,
      }),
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "AGENTS.md": "Instructions\n",
      ".claude/rules/issue-drafts.md": "<!-- @reference @auaust/metalbrain/rules/issue-drafts.md -->\n<!-- @end -->\n",
    }),
    options,
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  expect(await runSync(config, { names: ["agents", "readings"] })).toEqual([]);

  const resources = await config.resolve("resources");

  const installed = await config.context.filesystem.glob([".claude/**"]);

  return {
    snapshot: resources.get("state.github") !== undefined,
    files: installed.filter((file) => {
      return /planning|issue-drafts|planner|consultant|merger/u.test(file);
    }),
  };
}

describe("GitHub planning activation", () => {
  test("stays off without a github.com repository", async () => {
    expect(await describePlanning("https://gitlab.com/o/app.git")).toEqual({
      snapshot: false,
      files: [],
    });
  });

  test("is on by default for a github.com repository", async () => {
    const { snapshot, files } = await describePlanning("github:o/app");

    expect(snapshot).toBe(true);
    expect(files).toContain(".claude/rules/planning-sheet.md");
    expect(files).toContain(".claude/rules/issue-drafts.md");
  });

  test("a sync without planning removes its rules and installs none of its agents", async () => {
    const { files } = await describePlanning(
      "github:o/app",
      "{ github: { planning: false } }",
    );

    expect(files).toEqual([]);
  });

  test("an inactive extension's instructions may repeat a built-in's name or lack a body", async () => {
    const config = createConfig({
      planning: false,
      extensions: [
        {
          name: "inactive",
          root: resolveMetalbrainPackage().root,
          when: {
            config: "github.planning",
          },
          contributes: {
            "agents.instructions": [
              {
                kind: "rule",
                name: "git",
                category: "fixture",
              },
              {
                kind: "rule",
                name: "absent",
                category: "fixture",
              },
            ],
          },
        },
      ],
    });

    const instructions = await loadInstructionRegistry(
      createProjectSource(config),
    );

    expect(
      instructions
        .filter(({ entry }) => ["git", "absent"].includes(entry.name))
        .map(({ entry, active }) => [entry.name, active]),
    ).toEqual([
      ["git", true],
      ["git", false],
    ]);
  });

  test("an inactive extension contributes nothing without a root, and may ship a body no entry registers", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({
        name: "shipping",
        exports: { "./metalbrain/rules/*.md": "./rules/*.md" },
      }),
      "rules/registered.md": "Registered.\n",
      "rules/unregistered.md": "Unregistered.\n",
    });

    const when = { config: "github.planning" };

    const config = createConfig({
      planning: false,
      extensions: [
        {
          name: "rootless",
          when,
          contributes: {
            "agents.instructions": [
              {
                kind: "rule",
                name: "rootless",
                category: "fixture",
              },
            ],
          },
        },
        {
          name: "shipping",
          root: pathToFileURL(`${project.root}/`),
          when,
          contributes: {
            "agents.instructions": [
              {
                kind: "rule",
                name: "registered",
                category: "fixture",
              },
            ],
          },
        },
      ],
    });

    const instructions = await loadInstructionRegistry(
      createProjectSource(config),
    );

    expect(
      instructions
        .filter(({ entry }) => {
          return ["rootless", "registered", "unregistered"].includes(
            entry.name,
          );
        })
        .map(({ entry, active }) => [entry.name, active]),
    ).toEqual([["registered", false]]);
  });

  test("names github.planning when an extension requires inactive planning", async () => {
    const config = createConfig({
      extensions: [
        {
          name: "needs-planning",
          requires: ["@auaust/metalbrain/planning"],
          owns: {
            keys: {
              needsPlanning: {
                load() {
                  return Promise.resolve({
                    resolve() {
                      return true;
                    },
                  });
                },
              },
            },
          },
        },
      ],
    });

    const resolver: Resolver<ConfigContext> = config;

    await expect(resolver.resolve("needsPlanning")).rejects.toThrow(
      "set github.planning to true",
    );
  });
});
