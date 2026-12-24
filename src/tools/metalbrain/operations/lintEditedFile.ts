import { MissingEslintError } from "#tools/eslint/errors/MissingEslintError.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * The unfixable `warn` and `info` lint reports of `file`, or `undefined` when it
 * has none or the project lacks ESLint.
 */
export async function lintEditedFile(
  config: LoadedConfig,
  file: File,
): Promise<string | undefined> {
  const {
    formatAdvisoryMessages,
    listAdvisoryMessages,
  } = await import("#tools/eslint");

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
