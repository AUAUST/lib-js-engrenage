import { pathToFileURL } from "node:url";

import { describe, expect, test } from "vitest";

import { defined } from "@auaust/toolkit/object";

import { loadInstructionRegistry } from "#metalbrain/commands";
import { getAgentDefinitions } from "#metalbrain/runtimes/operations/getAgentDefinitions.ts";
import { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncGeneratedRules } from "#tools/metalbrain";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { Resolver } from "#foundation/options";
import type { ConfigContext } from "#project/config/types";

function createConfig({
  repository,
  planning,
  extensions = [],
}: {
  repository?: string;
  planning?: boolean;
  extensions?: readonly unknown[];
}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "app",
      type: "module",
      ...defined({ repository }),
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

async function describePlanning(config: ReturnType<typeof createConfig>) {
  const resources = await config.resolve("resources");

  await syncGeneratedRules(config);

  const instructions = await loadInstructionRegistry(
    createProjectSource(config),
  );

  const skills = await getSkillDefinitions({ instructions });

  return {
    snapshot: resources.get("state.github") !== undefined,
    sheet: await config.context.filesystem.exists(
      ".claude/rules/planning-sheet.md",
    ),
    skills: skills
      .map(({ name }) => name)
      .filter((name) => {
        return ["planning", "walking", "merging"].includes(name);
      })
      .toSorted(),
    agents: getAgentDefinitions(instructions)
      .map(({ entry }) => entry.name)
      .filter((name) => {
        return ["planner", "consultant", "merger"].includes(name);
      })
      .toSorted(),
  };
}

const off = {
  snapshot: false,
  sheet: false,
  skills: [],
  agents: [],
};

const on = {
  snapshot: true,
  sheet: true,
  skills: ["merging", "planning", "walking"],
  agents: ["consultant", "merger", "planner"],
};

describe("GitHub planning activation", () => {
  test("stays off without a github.com repository", async () => {
    expect(
      await describePlanning(
        createConfig({ repository: "https://gitlab.com/o/app.git" }),
      ),
    ).toEqual(off);
  });

  test("leaves out a skill the project refuses, with the agent sharing its body", async () => {
    const described = await describePlanning(
      createConfig({
        planning: true,
        extensions: [
          {
            "@auaust/metalbrain/planning": {
              "agents.instructions": { "skill/planning": false },
            },
          },
        ],
      }),
    );

    expect(described).toEqual({
      ...on,
      skills: ["merging", "walking"],
      agents: ["consultant", "merger"],
    });
  });

  test("leaves out the planning sheet's rule the project refuses, keeping planning's instructions", async () => {
    const config = createConfig({
      planning: true,
      extensions: [
        {
          "@auaust/metalbrain/planning": { "agents.rules": false },
        },
      ],
    });

    expect(await describePlanning(config)).toEqual({ ...on, sheet: false });
  });

  test("follows github.planning over the repository", async () => {
    expect(await describePlanning(createConfig({ planning: true }))).toEqual(
      on,
    );

    expect(
      await describePlanning(
        createConfig({ repository: "github:o/app", planning: false }),
      ),
    ).toEqual(off);
  });

  test("a sync without planning removes its rules and installs none of its agents", async () => {
    const project = createTemporaryProject({
      "package.json": '{"name":"app","type":"module"}',
      "engrenage.config.ts": "export default { agents: { preferred: ['claude'] }, github: { planning: false } };",
      "AGENTS.md": "Instructions\n",
      ".claude/rules/issue-drafts.md": "<!-- @reference @auaust/engrenage/metalbrain/rules/issue-drafts.md -->\n<!-- @end -->\n",
    });

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    expect(await runSync(config, { names: ["agents", "readings"] })).toEqual(
      [],
    );

    const installed = await config.context.filesystem.glob([".claude/**"]);

    expect(
      installed.filter((file) => {
        return /planning|issue-drafts|planner|consultant|merger/u.test(file);
      }),
    ).toEqual([]);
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
