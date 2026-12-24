import { boolean, looseObject, optional } from "valibot";

import { readJsonValue } from "#foundation/json";
import { validate } from "#foundation/options";
import { describeThrown } from "#foundation/thrown";
import { claudeHooks, claudeSettingsFile } from "#metalbrain/claude/constants";
import { hasHook } from "#metalbrain/claude/utils/hasHook.ts";
import { readHookGroups } from "#metalbrain/claude/utils/readHookGroups.ts";
import type { AgentCheckFinding } from "#metalbrain/runtimes";
import type { RuntimeSettingsCheck } from "#metalbrain/runtimes/ports";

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
      const present = readHookGroups(content, claudeSettingsFile);

      for (const hook of claudeHooks) {
        const found = hasHook(present, hook, roots);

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
