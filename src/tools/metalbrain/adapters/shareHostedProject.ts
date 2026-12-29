import { cache, cacheAsync } from "@auaust/toolkit/function";

import { openHostedProject } from "#tools/metalbrain/adapters/openHostedProject.ts";
import type { ConfigContext } from "#project/config";
import type { MetalbrainHosting } from "#tools/metalbrain/package";

/**
 * Opens the project of a config's context once per `openProject`, as each copy
 * of metalbrain reads only the projects it opened.
 */
export const shareHostedProject = cache((context: ConfigContext) => {
  return cacheAsync((openProject: MetalbrainHosting["openProject"]) => {
    return openHostedProject(context, { openProject });
  });
});
