import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncLefthookConfig } from "#tools/lefthook";

describe("agents.preferred", () => {
  test("fails on a name no active runtime contributes, naming the active ones", async () => {
    const config = createProjectConfig({
      root: createTemporaryProject().root,
      raw: {
        agents: { preferred: ["cursor"] },
      },
      configFile: undefined,
    });

    await expect(config.resolve("agents")).rejects.toThrow(
      "agents.preferred lists cursor, which no active agent runtime contributes; active runtimes: claude",
    );
  });

  test("recognises the commits of an agent no registered runtime states", async () => {
    const project = createTemporaryProject({ "lefthook.yml": "" });

    const config = createProjectConfig({
      root: project.root,
      raw: {
        agents: {
          preferred: ["claude"],
        },
        extensions: {
          "@auaust/metalbrain/claude": {
            "agents.runtimes": { claude: false },
          },
        },
      },
      configFile: undefined,
    });

    await expect(
      config.context.registry.contributions("agents.runtimes", config),
    ).resolves.toEqual([]);

    await syncLefthookConfig(config);

    await config.context.filesystem.flush();

    expect(project.read("lefthook.yml")).toContain('test -n "$CLAUDECODE"');
  });
});

describe("agents.runtimes", () => {
  test.each([
    ["instructions", 1],
    ["settings", "check.ts"],
    [
      "variables",
      {
        headless: { prefix: "CURSOR" },
      },
    ],
  ])("refuses a runtime whose %s is malformed", (field, value) => {
    const { root } = createTemporaryProject();

    expect(() => {
      return createProjectConfig({
        root,
        raw: {
          extensions: [
            {
              name: "cursor",
              contributes: {
                "agents.runtimes": [{ name: "cursor", [field]: value }],
              },
            },
          ],
        },
        configFile: undefined,
      });
    }).toThrow(`at ${field}`);
  });
});
