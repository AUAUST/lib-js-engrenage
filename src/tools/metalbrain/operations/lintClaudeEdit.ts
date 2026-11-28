import { looseObject, string } from "valibot";

import {
  resolveHookDirectory,
  validateHookPayload,
  type HookVerdict,
} from "#metalbrain/runtimes/index";
import { loadValidatedConfig, type LoadedConfig } from "#project/config/index";
import { MissingEslintError } from "#tools/eslint/errors/MissingEslintError";
import type { File } from "#types/File";

const payloadSchema = looseObject({
  cwd: string(),
  tool_input: looseObject({
    file_path: string(),
  }),
});

async function describeEdit(
  config: LoadedConfig,
  file: File,
): Promise<string | undefined> {
  const {
    formatAdvisoryMessages,
    listAdvisoryMessages,
  } = await import("#tools/eslint/index");

  try {
    return formatAdvisoryMessages(
      file,
      await listAdvisoryMessages(config, file),
    );
  } catch (error) {
    if (error instanceof MissingEslintError) {
      return;
    }

    throw error;
  }
}

/**
 * PostToolUse on Edit, MultiEdit and Write: shows the unfixable `warn` and `info`
 * lint reports of the edited file, nothing when the project lacks ESLint.
 */
export async function lintClaudeEdit(
  payload: unknown,
): Promise<HookVerdict | undefined> {
  const {
    cwd,
    tool_input: { file_path: file },
  } = validateHookPayload(payloadSchema, payload, "Claude Code");

  const config = await loadValidatedConfig(resolveHookDirectory(cwd));

  const context = await describeEdit(config, file);

  return context === undefined ? undefined : { decision: "context", context };
}
