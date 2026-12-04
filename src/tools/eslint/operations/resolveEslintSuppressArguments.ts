import { ensureAnyOf } from "#foundation/processes/index.ts";
import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";

export function resolveEslintSuppressArguments(
  args: readonly string[],
): string[] {
  const resolved = resolveEslintArguments(args);

  ensureAnyOf(
    resolved,
    ["--suppress-all", "--suppress-rule", "--prune-suppressions"],
    "--suppress-all",
  );

  return resolved;
}
