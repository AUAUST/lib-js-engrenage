import { readFile } from "node:fs/promises";

import type { ESLint } from "eslint";

import { isPlainObject } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import { appliedConfigsSetting } from "#tools/eslint/constants";
import { deriveInfoRules } from "#tools/eslint/operations/deriveInfoRules.ts";
import { loadEslint } from "#tools/eslint/operations/loadEslint.ts";
import { loadEslintConfigs } from "#tools/eslint/operations/loadEslintConfigs.ts";
import { keepReportableRules } from "#tools/eslint/utils/keepReportableRules.ts";
import type { LoadedConfig } from "#project/config";
import type { AdvisoryMessage, Config } from "#tools/eslint/types";
import type { File } from "#types";

// @debt matches any comment opening with `eslint`, in every language a config may add, so a comment that only mentions it lints the file with every rule
const inlineConfig = /(?:\/\*|\/\/|<!--|#)\s*eslint\s/u;

/**
 * Marks each config object setting rules with its index, so that the settings
 * ESLint merges for a file name the objects applying to it. Objects setting none
 * stay as they are, since a key beside `ignores` would end a global ignore.
 */
function markConfigs(configs: readonly Config[]): Config[] {
  return map(configs, (config, index) => {
    return config.rules === undefined
      ? config
      : {
          ...config,
          settings: {
            ...config.settings,
            [appliedConfigsSetting]: { [index]: true },
          },
        };
  });
}

async function listFileInfoRules(
  linter: ESLint,
  configs: readonly Config[],
  file: File,
): Promise<string[]> {
  const computed:
    Config | undefined = await linter.calculateConfigForFile(file);

  const applied = computed?.settings?.[appliedConfigsSetting];

  return isPlainObject(applied)
    ? deriveInfoRules(
        filter(configs, (_, index) => getOwn(applied, String(index)) === true),
      )
    : [];
}

/**
 * Leaves out of `configs` the rules no report can come from, unless the file
 * sets rules inline, since ESLint gives those the options the config holds.
 */
async function selectConfigs(
  configs: readonly Config[],
  file: File,
): Promise<readonly Config[]> {
  return inlineConfig.test(await readFile(file, "utf-8"))
    ? configs
    : keepReportableRules(configs);
}

/**
 * Lists the reports of a file's `warn` and `info` rules that carry no fix, since
 * fixes are applied by the gate.
 */
export async function listAdvisoryMessages(
  config: LoadedConfig,
  file: File,
): Promise<AdvisoryMessage[]> {
  const createLinter = await loadEslint(config);

  const configs = await loadEslintConfigs(config.context.root);

  const linter = createLinter({
    overrideConfigFile: true,
    overrideConfig: markConfigs(await selectConfigs(configs, file)),
    warnIgnored: false,
    ruleFilter: ({ severity }) => severity === 1,
  });

  const results = await linter.lintFiles(file);

  const infoRules = new Set(await listFileInfoRules(linter, configs, file));

  const messages: AdvisoryMessage[] = [];

  for (const result of results) {
    for (const { ruleId, line, column, message, fix } of result.messages) {
      if (ruleId != null && fix === undefined) {
        messages.push({
          line,
          column,
          ruleId,
          message,
          severity: infoRules.has(ruleId) ? "info" : "warn",
        });
      }
    }
  }

  return messages;
}
