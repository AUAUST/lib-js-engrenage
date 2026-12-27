import { relative } from "node:path";

import { listPrograms } from "@auaust/extendo/discovery";
import { map } from "@auaust/toolkit/array";

import { resolveScriptsLayout } from "#tools/extendo/operations/resolveScriptsLayout.ts";
import type { LoadedConfig } from "#project/config";
import type { SetScript } from "#project/package/ports";

/**
 * A script per program of the project's scripts layout, named after it, found
 * without loading it; none when the scripts environment declares no program.
 */
export async function resolveProgramScripts(
  config: LoadedConfig,
): Promise<readonly SetScript[]> {
  const layout = await resolveScriptsLayout(config);

  if (layout === undefined) {
    return [];
  }

  const programs = await listPrograms(layout);

  return map(programs, ({ name, file }) => {
    return {
      script: name,
      origin: `program ${relative(config.context.root, file)}`,
    };
  });
}
