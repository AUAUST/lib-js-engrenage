import { iterable } from "@auaust/toolkit";

import { ensureIncludes } from "#foundation/processes";
import { listScannedFiles } from "#tools/jscpd/operations/listScannedFiles.ts";
import { ensureCloneDetection } from "#tools/jscpd/utils/ensureCloneDetection.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Passes jscpd each scanned file, with `--absolute`: jscpd names a file relative
 * to the path argument holding it, a bare file name for a file argument; and
 * each detection setting the arguments do not set.
 */
export async function resolveJscpdArguments(
  config: LoadedConfig,
  args: readonly string[],
): Promise<string[]> {
  const files = await listScannedFiles(config);

  const resolved = [...args];

  // @debt Absolute paths repeat the project root on every clone; project-relative ones need jscpd to name files relative to its cwd.
  ensureIncludes(resolved, "--absolute");

  ensureCloneDetection(resolved);

  return [
    ...resolved,
    ...iterable.map(files, (file) => config.context.path(file)),
  ];
}
