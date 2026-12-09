import {
  pytest,
  pytestPassingStatuses,
  pytestVersion,
} from "#tools/pytest/constants";
import { runPythonToolStep } from "#tools/uv";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

/**
 * Runs each Python directory's tests in whole with pytest; given `changes`,
 * only the directories holding a Python file they change or remove. A directory
 * holding no tests passes.
 */
export async function checkWithPytest(
  config: LoadedConfig,
  changes?: GateChanges,
): Promise<GateResult> {
  return runPythonToolStep(config, {
    tool: pytest,
    version: pytestVersion,
    commands() {
      return [[]];
    },
    files: changes === undefined
      ? undefined
      : [...changes.files, ...changes.removed],
    passing: pytestPassingStatuses,
  });
}
