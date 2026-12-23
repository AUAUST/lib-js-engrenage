import { createExecutable } from "@auaust/extendo/executables";

import { restoreLinks } from "#tools/pnpm/operations/restoreLinks.ts";
import type { Directory } from "#types";

/**
 * Installs the dependencies of `root`, then restores the links the install
 * replaced, as its synced `prepare` script would.
 */
export async function installDependencies(root: Directory): Promise<void> {
  await createExecutable("pnpm")(["install"], {
    cwd: root,
    stdio: "inherit",
  });

  await restoreLinks(root);
}
