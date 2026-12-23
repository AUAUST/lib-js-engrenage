import {
  checkImportCycles,
  type GateChanges,
  type GateResult,
} from "#project/gate";
import { createRuffImportReader } from "#tools/ruff/adapters/createRuffImportReader.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Fails on import cycles between Python files; given `changes`, only in the
 * directories holding a Python file they change or remove.
 *
 * @provisional Probes whether batiment's model fits Python projects, which its
 * use in Interscript decides; nothing else for Python builds on it before then.
 */
export async function checkPythonImports(
  config: LoadedConfig,
  changes?: GateChanges,
): Promise<GateResult> {
  return checkImportCycles(
    createRuffImportReader(
      config,
      changes === undefined
        ? undefined
        : [...changes.files, ...changes.removed],
    ),
  );
}
