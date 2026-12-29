import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { syncClaudeSettings } from "@auaust/engrenage/metalbrain/claude";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

const settings = `{
  // Kept by the project.
  "permissions": {
    "deny": ["Read(**/.env)"]
  }
}
`;

describe("syncClaudeSettings", () => {
  test("adds the hooks to existing settings once", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
        "package.json": '{"type":"module"}',
        ".claude/settings.json": settings,
      }),
    );

    const config = await loadConfig(project.root);

    await syncClaudeSettings(config);

    await config.context.filesystem.flush();

    const current = project.read(".claude/settings.json");

    expect(current).toContain("// Kept by the project.");

    const actual = JSON.parse(current.replace("// Kept by the project.", ""));

    expect(actual.permissions).toEqual({
      deny: [
        "Read(**/.env)",
        "Bash(git commit --no-verify*)",
        "Bash(git commit -n*)",
        "Bash(LEFTHOOK=0 *)",
        "Bash(LEFTHOOK=false *)",
        "Bash(git config core.hooksPath*)",
        "Bash(git push*)",
      ],
    });

    expect(actual.hooks.PreToolUse).toEqual([
      {
        matcher: "Bash|Agent|Task|SendMessage",
        hooks: [
          {
            type: "command",
            command: expect.stringContaining(
              "exec node_modules/.bin/metalbrain hook claude PreToolUse guardToolUse --when ",
            ),
          },
        ],
      },
      {
        matcher: "*",
        hooks: [
          {
            type: "command",
            command: expect.stringContaining(
              "exec node_modules/.bin/metalbrain hook claude PreToolUse;",
            ),
            async: true,
          },
        ],
      },
    ]);

    await syncClaudeSettings(config);

    expect(config.context.filesystem.discard()).toEqual([]);
  });

  test("takes the subagent cache lifetime, the attribution and the refusal of settings from the configs", async () => {
    async function sync(options: string) {
      const project = hostMetalbrain(
        createTemporaryProject({
          "engrenage.config.ts": 'export default { agents: { preferred: ["claude"], attribution: false } };\n',
          "package.json": '{"type":"module"}',
        }),
        `{ ${options} }`,
      );

      const config = await loadConfig(project.root);

      await syncClaudeSettings(config, { settings: true });

      return config.context.filesystem.read(".claude/settings.json");
    }

    expect(
      JSON.parse((await sync('subagentCacheTtl: "1h"')) ?? ""),
    ).toMatchObject({
      subagentPromptCacheTtl: "1h",
      attribution: { commit: "", pr: "" },
    });

    expect(await sync("claudeSettings: false")).toBeUndefined();
  });
});
