import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader.ts";
import { showConsoleOutput } from "#tools/vitest/operations/showConsoleOutput.ts";
import { dropVitestMode } from "#tools/vitest/utils/dropVitestMode.ts";

export function resolveVitestWatchArguments(args: readonly string[]): string[] {
  return ensureNativeConfigLoader([
    "watch",
    ...showConsoleOutput(dropVitestMode("watch", args)),
  ]);
}
