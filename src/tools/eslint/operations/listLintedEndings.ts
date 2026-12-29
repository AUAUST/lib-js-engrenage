import { eslint } from "#tools/eslint/constants";
import { loadEslintConfigs } from "#tools/eslint/operations/loadEslintConfigs.ts";
import { listFileEndings } from "#tools/eslint/utils/listFileEndings.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The endings of the names of every file the project's ESLint config lints, none
 * without ESLint; an empty one stands for any name.
 */
export async function listLintedEndings({
  resolve,
  context,
}: LoadedConfig): Promise<string[]> {
  const dependencies = await resolve("dependencies");

  return dependencies.hasDependency(eslint)
    ? listFileEndings(await loadEslintConfigs(context.root))
    : [];
}
