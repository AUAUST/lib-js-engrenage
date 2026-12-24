import { describe, expect, test } from "vitest";

import { createHookCommand } from "#metalbrain/claude";
import {
  claudeStopHook,
  claudeThoroughnessHookArgs,
} from "#metalbrain/claude/constants";
import { loadInstructionInputs } from "#metalbrain/commands";
import { hookRoots } from "#metalbrain/commands/constants";
import { metalbrainHook } from "#metalbrain/runtimes/constants";
import { getInstructionTemplates } from "#metalbrain/runtimes/operations/getInstructionTemplates.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createInstructionProject } from "#tests/helpers/createInstructionProject.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";

const thoroughnessHook = [
  {
    matcher: "*",
    hooks: [
      {
        type: "command",
        command: createHookCommand(
          `${claudeThoroughnessHookArgs} standard`,
          hookRoots,
          metalbrainHook,
        ),
      },
    ],
  },
];

async function render(agent: object) {
  const project = createInstructionProject({
    instructions: [
      {
        kind: "agent",
        name: "helper",
        description: "Helper",
        ...agent,
      },
    ],
    bodies: {
      "agents/helper": "# Helper\n",
    },
  });

  const config = await loadConfig(project.root);

  return getInstructionTemplates(
    await loadInstructionInputs(createProjectSource(config)),
  );
}

async function renderFrontmatter(agent: object) {
  const { agents } = await render(agent);

  return agents[0]?.files[0]?.frontmatter?.values;
}

describe("getInstructionTemplates", () => {
  test.each([
    [{ effort: "extreme" }, /received "extreme"[\s\S]*effort/],
    [{ tools: ["Bash", 1] }, /tools/],
  ])(
    "rejects an invalid agent setting, naming the agent",
    async (agent, message) => {
      const rendering = render(agent);

      await expect(rendering).rejects.toThrow('Agent "helper" entry');

      await expect(rendering).rejects.toThrow(message);
    },
  );

  test("renders the stop hook for a gated agent, without its gate and efforts keys", async () => {
    expect(
      await renderFrontmatter({
        efforts: { complex: "high" },
        gate: true,
      }),
    ).toEqual({
      name: "helper",
      description: "Helper",
      hooks: {
        PreToolUse: thoroughnessHook,
        Stop: [
          {
            hooks: [
              {
                type: "command",
                command: createHookCommand(
                  claudeStopHook.args,
                  hookRoots,
                  claudeStopHook.program,
                ),
              },
            ],
          },
        ],
      },
    });
  });

  test("renders an ungated agent's tool allowlist and thoroughness hook alone", async () => {
    expect(
      await renderFrontmatter({
        runtimes: {
          claude: { tools: ["Bash", "Read"] },
        },
      }),
    ).toEqual({
      name: "helper",
      description: "Helper",
      tools: ["Bash", "Read"],
      hooks: {
        PreToolUse: thoroughnessHook,
      },
    });
  });
});
