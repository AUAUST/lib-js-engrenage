import { isDeepStrictEqual } from "node:util";

import { array, optional, string } from "valibot";

import { entries } from "@auaust/toolkit/object";

import { readJsonValue, writeJsonValue } from "#foundation/json";
import { emptyObjectFile } from "#foundation/json/constants";
import { validate } from "#foundation/options";
import { syncHooks, type SubagentCacheTtl } from "#metalbrain/runtimes";
import {
  claudeHiddenAttribution,
  claudeHookMarkers,
  claudeHooks,
  claudeSettingsFile,
} from "#metalbrain/runtimes/constants";
import { jsonIndentation } from "#project/format/constants";
import { claudePermissions } from "#tools/metalbrain/claude/constants";
import { hookRoots } from "#tools/metalbrain/constants";
import { loadWorkspace } from "#tools/metalbrain/operations/loadWorkspace.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { LoadedConfig } from "#project/config";

async function syncAttribution(
  config: {
    filesystem: Filesystem;
    resolve(...paths: string[]): string;
  },
  attribution: boolean,
) {
  const path = config.resolve(claudeSettingsFile);
  const location = ["attribution"];

  const content = (
    (await config.filesystem.read(claudeSettingsFile)) ?? emptyObjectFile
  );

  const hidden = isDeepStrictEqual(
    readJsonValue(content, path, location),
    claudeHiddenAttribution,
  );

  if (attribution && hidden) {
    await config.filesystem.write(
      claudeSettingsFile,
      writeJsonValue(content, path, location, undefined, jsonIndentation),
    );
  } else if (!attribution && !hidden) {
    await config.filesystem.write(
      claudeSettingsFile,
      writeJsonValue(
        content,
        path,
        location,
        claudeHiddenAttribution,
        jsonIndentation,
      ),
    );
  }
}

async function syncPermissions(config: {
  filesystem: Filesystem;
  resolve(...paths: string[]): string;
}) {
  const path = config.resolve(claudeSettingsFile);

  let content = (
    (await config.filesystem.read(claudeSettingsFile)) ?? emptyObjectFile
  );

  for (const [list, wanted] of entries(claudePermissions)) {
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
          jsonIndentation,
          { isArrayInsertion: true },
        );
      }
    }
  }

  await config.filesystem.write(claudeSettingsFile, content);
}

async function syncSubagentCacheTtl(
  config: {
    filesystem: Filesystem;
    resolve(...paths: string[]): string;
  },
  ttl: SubagentCacheTtl,
) {
  const path = config.resolve(claudeSettingsFile);
  const location = ["subagentPromptCacheTtl"];

  const content = (
    (await config.filesystem.read(claudeSettingsFile)) ?? emptyObjectFile
  );

  if (readJsonValue(content, path, location) !== ttl) {
    await config.filesystem.write(
      claudeSettingsFile,
      writeJsonValue(content, path, location, ttl, jsonIndentation),
    );
  }
}

/**
 * Writes engrenage's hooks, permissions, subagent cache TTL and attribution into
 * `.claude/settings.json`, keeping the entries it does not own. Does nothing
 * unless `claude` is a preferred agent and `agents.claudeSettings` is not `false`;
 * with the option unset, it writes only when the file exists, `settings` is set
 * or attribution is disabled.
 */
export async function syncClaudeSettings(
  loaded: LoadedConfig,
  {
    settings = false,
  }: {
    /**
     * Creates `.claude/settings.json` when it is missing.
     */
    settings?: boolean;
  } = {},
) {
  const { resolve, context } = loaded;

  const config = {
    filesystem: context.filesystem,
    resolve: context.path,
    agents: await resolve("agents"),
  };

  const { claudeSettings: configured, attribution } = config.agents;

  if (
    config.agents.preferred?.includes("claude") !== true ||
    configured === false ||
    !(
      configured === true ||
      settings ||
      attribution === false ||
      (await config.filesystem.exists(claudeSettingsFile))
    )
  ) {
    return;
  }

  await syncHooks(await loadWorkspace(loaded), {
    file: claudeSettingsFile,
    hooks: claudeHooks,
    markers: claudeHookMarkers,
    roots: hookRoots,
    indentation: jsonIndentation,
  });

  await syncPermissions(config);

  await syncSubagentCacheTtl(config, config.agents.subagentCacheTtl);

  if (attribution !== undefined) {
    await syncAttribution(config, attribution);
  }
}
