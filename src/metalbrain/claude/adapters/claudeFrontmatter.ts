import { pick } from "@auaust/toolkit/object";

import {
  claudeAgentFrontmatterKeys,
  claudeSkillFrontmatterKeys,
  claudeStopHook,
  claudeThoroughnessHookArgs,
} from "#metalbrain/claude/constants";
import { createHookCommand } from "#metalbrain/claude/utils/createHookCommand.ts";
import { metalbrainHook } from "#metalbrain/runtimes/constants";
import type { RuntimeFrontmatter } from "#metalbrain/runtimes";

const agentSettings = [
  "name",
  "description",
  "model",
  "effort",
  "tools",
  "disallowedTools",
] as const;

/**
 * Frontmatter of Claude Code's skill and agent files, an agent's holding the
 * thoroughness hook and, when gated, the stop gate.
 */
export const claudeFrontmatter: RuntimeFrontmatter = {
  skill({ name, description, invocation }) {
    return {
      keys: claudeSkillFrontmatterKeys,
      values: {
        name,
        description,
        ...(invocation === "explicit" && { "disable-model-invocation": true }),
      },
    };
  },
  agent(agent, roots) {
    const { gate, thoroughness = "standard" } = agent;

    return {
      keys: claudeAgentFrontmatterKeys,
      values: {
        ...pick(agent, ...agentSettings),
        hooks: {
          PreToolUse: [
            {
              matcher: "*",
              hooks: [
                {
                  type: "command",
                  command: createHookCommand(
                    `${claudeThoroughnessHookArgs} ${thoroughness}`,
                    roots,
                    metalbrainHook,
                  ),
                },
              ],
            },
          ],
          ...(gate === true && {
            Stop: [
              {
                hooks: [
                  {
                    type: "command",
                    command: createHookCommand(
                      claudeStopHook.args,
                      roots,
                      claudeStopHook.program,
                    ),
                  },
                ],
              },
            ],
          }),
        },
      },
    };
  },
};
