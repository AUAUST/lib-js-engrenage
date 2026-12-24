import { array, boolean, looseObject, optional, record, string } from "valibot";

import { readJsonValue } from "#foundation/json";
import { validate } from "#foundation/options";
import { describeThrown } from "#foundation/thrown";
import { claudeHooks, claudeSettingsFile } from "#metalbrain/claude/constants";
import { matchesHookEntry } from "#metalbrain/claude/utils/matchesHookEntry.ts";
import type { AgentCheckFinding } from "#metalbrain/runtimes";
import type { RuntimeSettingsCheck } from "#metalbrain/runtimes/ports";

// @debt duplicates the hooks schema of syncHooks
const hooksSchema = optional(
  record(
    string(),
    array(
      looseObject({
        matcher: optional(string()),
        hooks: optional(
          array(
            looseObject({
              command: optional(string()),
              if: optional(string()),
              onFailure: optional(string()),
              async: optional(boolean()),
            }),
          ),
        ),
      }),
    ),
  ),
);

const claudeConfigSchema = looseObject({
  disableAllHooks: optional(boolean()),
  allowManagedHooksOnly: optional(boolean()),
});

type Finding = Pick<AgentCheckFinding, "status" | "message">;

/**
 * Checks the hooks sync writes into `.claude/settings.json`, and that no setting
 * there turns them off.
 */
export const checkClaudeSettings: RuntimeSettingsCheck = async (
  filesystem,
  roots,
) => {
  const findings: Finding[] = [];

  function add(status: Finding["status"], message: string) {
    findings.push({ status, message });
  }

  try {
    const content = await filesystem.read(claudeSettingsFile);

    if (content === undefined) {
      add("conflicting", `${claudeSettingsFile}: missing required hooks`);
    } else {
      const present = (
        validate(
          hooksSchema,
          readJsonValue(content, claudeSettingsFile, ["hooks"]),
          `${claudeSettingsFile} hooks`,
        ) ?? {}
      );

      for (const hook of claudeHooks) {
        const found = present[hook.event]?.some((group) => {
          return (
            group.matcher === hook.matcher &&
            group.hooks?.some((entry) => matchesHookEntry(entry, hook, roots))
          );
        });

        add(
          found ? "configured" : "conflicting",
          `${claudeSettingsFile}: ${hook.event} ${hook.matcher} ${found ? "configured" : "missing or outdated generated hook"}`,
        );
      }

      const settings = validate(
        claudeConfigSchema,
        readJsonValue(content, claudeSettingsFile, []),
        claudeSettingsFile,
      );

      if (
        settings.disableAllHooks === true ||
        settings.allowManagedHooksOnly === true
      ) {
        add(
          "disabled",
          `${claudeSettingsFile}: project hooks disabled by disableAllHooks or allowManagedHooksOnly`,
        );
      }
    }
  } catch (error) {
    add("conflicting", describeThrown(error));
  }

  return findings;
};
