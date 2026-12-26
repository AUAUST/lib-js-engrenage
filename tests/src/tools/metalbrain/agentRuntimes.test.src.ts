import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncLefthookConfig } from "#tools/lefthook";

describe("agents.preferred", () => {
  test("fails on a name neither engrenage nor metalbrain recognises, naming those they do", async () => {
    const config = createProjectConfig({
      root: createTemporaryProject().root,
      raw: {
        agents: { preferred: ["cursor"] },
      },
      configFile: undefined,
    });

    await expect(config.resolve("agents")).rejects.toThrow(
      "agents.preferred lists cursor, which neither engrenage nor @auaust/metalbrain recognises; recognised agents: claude",
    );
  });

  test("recognises an agent's commits without metalbrain", async () => {
    const project = createTemporaryProject({ "lefthook.yml": "" });

    const config = createProjectConfig({
      root: project.root,
      raw: {
        agents: {
          preferred: ["claude"],
        },
      },
      configFile: undefined,
    });

    await syncLefthookConfig(config);

    await config.context.filesystem.flush();

    expect(project.read("lefthook.yml")).toContain('test -n "$CLAUDECODE"');
  });
});
