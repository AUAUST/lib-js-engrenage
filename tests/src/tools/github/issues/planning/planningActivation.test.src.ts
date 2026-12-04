import { describe, expect, test } from "vitest";

import { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";
import { syncGeneratedRules } from "#tools/metalbrain/index.ts";
import { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
import type { Resolver } from "#foundation/options/index.ts";
import type { ConfigContext } from "#project/config/types/ConfigContext.ts";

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
      ...(repository === undefined ? {} : { repository }),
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

  const skills = await getSkillDefinitions({
    instructions: await loadInstructionRegistry(config),
  });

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
  };
}

const off = {
  snapshot: false,
  sheet: false,
  skills: [],
};

const on = {
  snapshot: true,
  sheet: true,
  skills: ["merging", "planning", "walking"],
};

describe("GitHub planning activation", () => {
  test("stays off without a github.com repository", async () => {
    expect(
      await describePlanning(
        createConfig({ repository: "https://gitlab.com/o/app.git" }),
      ),
    ).toEqual(off);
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

  test("names github.planning when an extension requires inactive planning", async () => {
    const config = createConfig({
      extensions: [
        {
          name: "needs-planning",
          requires: ["tools/github/issues/planning"],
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
