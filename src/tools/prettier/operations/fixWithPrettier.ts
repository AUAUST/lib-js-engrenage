import { packages } from "#constants";
import {
  runGateBinary,
  type GateChanges,
  type GateResult,
} from "#project/gate";
import type { LoadedConfig } from "#project/config";

// @debt only changed files are formatted, so a Prettier config or plugin change leaves unchanged files for CI to reject
// @debt every changed file is formatted, including files outside the declared environments and engrenage's own files
export async function fixWithPrettier(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  if (files.length === 0) {
    return { ok: true, output: "" };
  }

  return runGateBinary(config.context.root, packages.prettier, [
    "--write",
    "--ignore-unknown",
    "--",
    ...files,
  ]);
}
