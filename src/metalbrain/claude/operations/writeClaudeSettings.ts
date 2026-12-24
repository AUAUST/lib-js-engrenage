import { isDeepStrictEqual } from "node:util";

import { array, optional, string } from "valibot";

import { entries } from "@auaust/toolkit/object";

import {
  readJsonValue,
  writeJsonValue,
  type JsonIndentation,
  type JsonValue,
} from "#foundation/json";
import { emptyObjectFile } from "#foundation/json/constants";
import { validate } from "#foundation/options";
import {
  claudeHiddenAttribution,
  claudeHookMarkers,
  claudeHooks,
  claudeSettingsFile,
} from "#metalbrain/claude/constants";
import { syncHooks } from "#metalbrain/claude/operations/syncHooks.ts";
import { resolveWithin } from "#metalbrain/files";
import type {
  ClaudePermissions,
  SubagentCacheTtl,
} from "#metalbrain/claude/types";
import type { HookRoots } from "#metalbrain/runtimes";
import type { Workspace } from "#metalbrain/workspace";

/**
 * Writes the value `choose` returns for the current one, leaving the setting as
 * found when it returns nothing.
 */
async function updateSetting(
  { root, filesystem }: Workspace,
  key: string,
  indentation: JsonIndentation,
  choose: (
    current: unknown,
  ) => { readonly value: JsonValue | undefined } | undefined,
) {
  const path = resolveWithin(root, claudeSettingsFile);

  const content = (
    (await filesystem.read(claudeSettingsFile)) ?? emptyObjectFile
  );

  const chosen = choose(readJsonValue(content, path, [key]));

  if (chosen !== undefined) {
    await filesystem.write(
      claudeSettingsFile,
      writeJsonValue(content, path, [key], chosen.value, indentation),
    );
  }
}

async function syncPermissions(
  { root, filesystem }: Workspace,
  permissions: ClaudePermissions,
  indentation: JsonIndentation,
) {
  const path = resolveWithin(root, claudeSettingsFile);

  let content = (await filesystem.read(claudeSettingsFile)) ?? emptyObjectFile;

  for (const [list, wanted = []] of entries(permissions)) {
    const present = (
      validate(
        optional(array(string())),
        readJsonValue(content, path, ["permissions", list]),
        `${claudeSettingsFile} permissions.${list}`,
      ) ?? []
    );

    for (const rule of wanted) {
      if (!present.includes(rule)) {
        content = writeJsonValue(
          content,
          path,
          ["permissions", list, -1],
          rule,
          indentation,
          { isArrayInsertion: true },
        );
      }
    }
  }

  await filesystem.write(claudeSettingsFile, content);
}

/**
 * Writes metalbrain's hooks, the host's `permissions`, the subagent cache TTL
 * and, when set, the attribution into `.claude/settings.json`, keeping the
 * entries it does not own.
 */
export async function writeClaudeSettings(
  workspace: Workspace,
  {
    permissions,
    roots,
    indentation,
    subagentCacheTtl,
    attribution,
  }: {
    /**
     * Rules added to the settings' own, removing none.
     */
    permissions: ClaudePermissions;
    /**
     * Markers each hook command finds the project root by.
     */
    roots: HookRoots;
    /**
     * Indentation of the values written.
     */
    indentation: JsonIndentation;
    /**
     * Prompt cache lifetime of subagent requests.
     */
    subagentCacheTtl: SubagentCacheTtl;
    /**
     * Whether Claude Code credits itself; unset, its setting stays as found.
     */
    attribution?: boolean | undefined;
  },
): Promise<void> {
  await syncHooks(workspace, {
    file: claudeSettingsFile,
    hooks: claudeHooks,
    markers: claudeHookMarkers,
    roots,
    indentation,
  });

  await syncPermissions(workspace, permissions, indentation);

  await updateSetting(
    workspace,
    "subagentPromptCacheTtl",
    indentation,
    (current) => {
      return current === subagentCacheTtl
        ? undefined
        : { value: subagentCacheTtl };
    },
  );

  if (attribution !== undefined) {
    await updateSetting(workspace, "attribution", indentation, (current) => {
      return isDeepStrictEqual(current, claudeHiddenAttribution) === attribution
        ? { value: attribution ? undefined : claudeHiddenAttribution }
        : undefined;
    });
  }
}
