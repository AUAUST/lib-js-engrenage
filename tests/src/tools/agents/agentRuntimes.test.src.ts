import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config/index.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";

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

  test.each([
    { preferred: ["claude", "codex"] },
    { preferred: ["claude"], codexHooks: true },
  ])("fails on a Codex setting, naming its removal: %o", async (agents) => {
    const config = createProjectConfig({
      root: createTemporaryProject().root,
      raw: { agents },
      configFile: undefined,
    });

    await expect(config.resolve("agents")).rejects.toThrow(
      "Codex support was removed",
    );
  });
});
