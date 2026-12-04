import { ensureIncludes } from "#foundation/processes/index.ts";
import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader.ts";
import { showConsoleOutput } from "#tools/vitest/operations/showConsoleOutput.ts";
import { dropVitestMode } from "#tools/vitest/utils/dropVitestMode.ts";

export function resolveVitestCoverageArguments(
  args: readonly string[],
): string[] {
  const resolved = showConsoleOutput(dropVitestMode("run", args));

  ensureIncludes(resolved, "--coverage");

  return ensureNativeConfigLoader(["run", ...resolved]);
}
