import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader";
import { showConsoleOutput } from "#tools/vitest/operations/showConsoleOutput";
import { dropVitestMode } from "#tools/vitest/utils/dropVitestMode";

export function resolveVitestWatchArguments(args: readonly string[]): string[] {
  return ensureNativeConfigLoader([
    "watch",
    ...showConsoleOutput(dropVitestMode("watch", args)),
  ]);
}
