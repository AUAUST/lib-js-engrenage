import { deriveInfoRules } from "#tools/eslint/operations/deriveInfoRules";
import { loadEslint } from "#tools/eslint/operations/loadEslint";
import { loadEslintConfigs } from "#tools/eslint/operations/loadEslintConfigs";
import type { LoadedConfig } from "#project/config/index";
import type { AdvisoryMessage } from "#tools/eslint/types/AdvisoryMessage";
import type { File } from "#types/File";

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

  // @debt deriveInfoRules ignores each config object's `files` and `ignores`, so a rule reset for other files mislabels this file's reports; derive the labels from the config ESLint computes for this file.
  const infoRules = new Set(deriveInfoRules(configs));

  const results = await createLinter({
    overrideConfigFile: true,
    overrideConfig: configs,
    warnIgnored: false,
    ruleFilter: ({ severity }) => severity === 1,
  }).lintFiles(file);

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
