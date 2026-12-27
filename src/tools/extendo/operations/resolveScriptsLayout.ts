import { join } from "node:path";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { noRoles } from "#batiment/roles/constants";
import type { ConfigResolver } from "#project/config";
import type { ScriptsLayout } from "#tools/extendo/types";

/**
 * The layout of the project's scripts programs, loading the environment and role
 * modules only once called.
 *
 * @returns `undefined` when the scripts environment is inactive or its roles
 * declare no `program` file.
 */
export async function resolveScriptsLayout(
  config: ConfigResolver,
): Promise<ScriptsLayout | undefined> {
  const [
    { discoverEnvironment },
    { getExecutableFile, getProgramFile },
  ] = await awaitAll([
    import("#project/environments"),
    import("#batiment/roles"),
  ]);

  const [{ active, dirs }, { scripts: roles = noRoles }] = await awaitAll([
    discoverEnvironment(config, "scripts"),
    config.resolve("environmentRoles"),
  ]);

  const entry = getProgramFile(roles);

  if (!active || entry === undefined) {
    return;
  }

  return {
    directories: map(dirs, (dir) => {
      return join(config.context.root, dir);
    }),
    entry,
    executable: getExecutableFile(roles),
  };
}
