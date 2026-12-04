import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader.ts";
import { showConsoleOutput } from "#tools/vitest/operations/showConsoleOutput.ts";
import { dropVitestMode } from "#tools/vitest/utils/dropVitestMode.ts";

export function resolveVitestArguments(args: readonly string[]): string[] {
  return ensureNativeConfigLoader([
    "run",
    ...showConsoleOutput(dropVitestMode("run", args)),
  ]);
}
