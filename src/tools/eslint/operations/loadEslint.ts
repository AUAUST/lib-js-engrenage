import type { ESLint } from "eslint";

import { eslint } from "#constants";
import { eslintFlags } from "#tools/eslint/constants.ts";
import { MissingEslintError } from "#tools/eslint/errors/MissingEslintError.ts";
import type { LoadedConfig } from "#project/config/index.ts";

export async function loadEslint({
  resolve,
  context,
}: LoadedConfig): Promise<
  (options: Omit<ESLint.Options, "cwd" | "cache">) => ESLint
> {
  const dependencies = await resolve("dependencies");

  if (!dependencies.hasDependency(eslint)) {
    throw new MissingEslintError();
  }

  const { ESLint } = await import("eslint");

  function createLinter(options: Omit<ESLint.Options, "cwd" | "cache">) {
    return new ESLint({
      ...options,
      flags: [...eslintFlags],
      cwd: context.root,
      cache: false,
    });
  }

  return createLinter;
}
