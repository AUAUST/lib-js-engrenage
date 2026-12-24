import { pick } from "@auaust/toolkit/object";

import { validate } from "#foundation/options";
import { claudeAgentSchema } from "#metalbrain/claude/config/schemas/claudeAgentSchema.ts";
import {
  claudeAgentFrontmatterKeys,
  claudeRuntime,
  claudeSkillFrontmatterKeys,
  claudeStopHook,
  claudeThoroughnessHookArgs,
} from "#metalbrain/claude/constants";
import { createHookCommand } from "#metalbrain/claude/utils/createHookCommand.ts";
import { metalbrainHook } from "#metalbrain/runtimes/constants";
import type { RuntimeFrontmatter } from "#metalbrain/runtimes";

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
    const { gate, thoroughness = "standard", runtimes } = agent;

    const settings = validate(
      claudeAgentSchema,
      runtimes?.[claudeRuntime.name] ?? {},
      `Agent "${agent.name}" entry runtimes.${claudeRuntime.name}`,
    );

    return {
      keys: claudeAgentFrontmatterKeys,
      values: {
        ...pick(agent, "name", "description"),
        ...pick(settings, "model"),
        ...pick(agent, "effort"),
        ...pick(settings, "tools", "disallowedTools"),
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
