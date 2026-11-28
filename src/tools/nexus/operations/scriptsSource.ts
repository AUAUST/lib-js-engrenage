import { join } from "node:path";

import { nodeCondition } from "#constants";
import { directorySource, type CommandLoader } from "#nexus/cli/index";
import { scriptEntry, scriptExecutable } from "#tools/nexus/constants";
import type { Directories } from "#types/Directories";

async function readScriptsDirectories(): Promise<Directories> {
  const [{ loadConfig }, { discoverEnvironment }] = await Promise.all([
    import("#project/config/index"),
    import("#project/environments/index"),
  ]);

  const config = await loadConfig();

  const { active, dirs } = await discoverEnvironment(config, "scripts");

  return active
    ? dirs.map((dir) => {
        return join(config.context.root, dir);
      })
    : [];
}

/**
 * Declares the loader of the project's scripts: a command per directory of its
 * scripts environment's directories holding a program, by the `programs` layout,
 * loading the project's config only once called, its executables resolving
 * modules under engrenage's Node condition; shadowable, so a command engrenage
 * provides keeps its name.
 *
 * @pure
 */
export function scriptsSource(): CommandLoader {
  return directorySource({
    directories: readScriptsDirectories,
    entry: scriptEntry,
    executable: scriptExecutable,
    conditions: [nodeCondition],
    shadowable: true,
  });
}
