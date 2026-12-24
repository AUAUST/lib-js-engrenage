import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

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
