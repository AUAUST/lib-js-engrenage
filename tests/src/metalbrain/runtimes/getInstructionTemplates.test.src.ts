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
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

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
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], extensions: ["@fixtures/instructions"] };',
    "node_modules/@fixtures/instructions/package.json": JSON.stringify({
      name: "@fixtures/instructions",
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/agents/*.md": "./metalbrain/agents/*.md",
      },
    }),
    "node_modules/@fixtures/instructions/agents.js": `export default ${JSON.stringify(
      {
        instructions: [
          {
            kind: "agent",
            name: "helper",
            category: "fixture",
            description: "Helper",
            ...agent,
          },
        ],
      },
    )};`,
    "node_modules/@fixtures/instructions/metalbrain/agents/helper.md": "# Helper\n",
  });

  return getInstructionTemplates(
    await loadInstructionInputs(await loadOwnSource(project.root)),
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
