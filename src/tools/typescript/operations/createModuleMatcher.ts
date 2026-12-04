import { createLanguageFileMatcher } from "#project/environments/index.ts";
import {
  declarationExtension,
  typescript,
} from "#tools/typescript/constants.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ModuleMatcher } from "#tools/typescript/types/ModuleMatcher.ts";
import type { File } from "#types/File.ts";

/**
 * Matches the TypeScript modules of the scope `config` resolves: its TypeScript
 * files, but declarations.
 *
 * @throws When a matched file lies in no environment.
 */
export async function createModuleMatcher(
  config: ConfigResolver,
): Promise<ModuleMatcher> {
  const isTypescriptFile = await createLanguageFileMatcher(config, typescript);

  return (file: File) => {
    return !file.endsWith(declarationExtension) && isTypescriptFile(file);
  };
}
