import { ruff } from "#tools/ruff/constants";
import { runPythonToolStep } from "#tools/uv";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";

/**
 * Checks every Python directory's lint diagnostics and formatting with
 * Ruff, writing no file.
 */
export async function checkWithRuff(config: LoadedConfig): Promise<GateResult> {
  return runPythonToolStep(config, {
    tool: ruff,
    commands() {
      return [["check"], ["format", "--check"]];
    },
  });
}
