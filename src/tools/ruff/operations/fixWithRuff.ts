import { ruff } from "#tools/ruff/constants";
import { runPythonToolStep } from "#tools/uv";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

/**
 * Fixes then formats the changed Python files with Ruff, failing on the
 * diagnostics no fix resolves.
 */
export async function fixWithRuff(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  return runPythonToolStep(config, {
    tool: ruff,
    commands(own = []) {
      return [
        ["check", "--fix", "--force-exclude", "--", ...own],
        ["format", "--force-exclude", "--", ...own],
      ];
    },
    files,
  });
}
