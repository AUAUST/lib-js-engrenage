import { cacheAsync } from "@auaust/toolkit/function";

import { openHostedProject } from "#tools/metalbrain/adapters/openHostedProject.ts";
import type { ConfigResolver } from "#project/config";

function loadProject({ context }: ConfigResolver) {
  return openHostedProject(context);
}

/**
 * The project `openHostedProject` opens, one per loaded config.
 *
 * @throws {Error} Metalbrain's package is not installed, or its config is missing.
 */
export const loadHostedProject = cacheAsync(loadProject, {
  resolveKey: ({ context }) => context,
});
