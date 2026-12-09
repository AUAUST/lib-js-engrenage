import { ty } from "#tools/ty/constants";
import { runPythonToolStep } from "#tools/uv";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

/**
 * Type-checks each Python directory in whole with ty; given `changes`, only the
 * directories holding a Python file they change or remove.
 */
export async function checkWithTy(
  config: LoadedConfig,
  changes?: GateChanges,
): Promise<GateResult> {
  return runPythonToolStep(
    config,
    ty,
    () => {
      return [["check"]];
    },
    changes === undefined ? undefined : [...changes.files, ...changes.removed],
  );
}
