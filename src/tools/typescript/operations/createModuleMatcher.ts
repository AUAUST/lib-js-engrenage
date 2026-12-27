import { awaitAll } from "@auaust/toolkit/async";
import { endsWith } from "@auaust/toolkit/string";

import { declarationExtension } from "#batiment/typescript/constants";
import {
  createLanguageFileMatcher,
  type ModuleMatcher,
} from "#project/environments";
import { createTestFileMatcher } from "#project/structure";
import { typescript } from "#tools/typescript/constants";
import type { ConfigResolver } from "#project/config";
import type { File } from "#types";

/**
 * Matches the TypeScript modules of the scope `config` resolves: its TypeScript
 * files, but declarations and test files.
 *
 * @throws When a matched file lies in no environment.
 */
export async function createModuleMatcher(
  config: ConfigResolver,
): Promise<ModuleMatcher> {
  const [isTypescriptFile, isTestFile] = await awaitAll([
    createLanguageFileMatcher(config, typescript),
    createTestFileMatcher(config),
  ]);

  return (file: File) => {
    return (
      !endsWith(file, declarationExtension) &&
      !isTestFile(file) &&
      isTypescriptFile(file)
    );
  };
}
