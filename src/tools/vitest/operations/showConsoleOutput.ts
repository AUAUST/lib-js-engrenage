import { ensureAnyOf } from "#foundation/processes/index.ts";

/**
 * Shows every test's console output unless `args` set `--silent`, as Vitest's
 * reporter for agents would otherwise show only that of failing tests.
 */
export function showConsoleOutput(args: readonly string[]): string[] {
  const shown = [...args];

  ensureAnyOf(shown, ["--silent"], "--silent=false");

  return shown;
}
