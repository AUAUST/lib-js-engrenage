import { join } from "node:path";

import { noRoles } from "#batiment/roles/constants";
import { nodeCondition } from "#constants";
import { directorySource, type CommandLoader } from "#nexus/cli/index";

async function loadScripts(): ReturnType<CommandLoader> {
  const [
    { loadConfig },
    { discoverEnvironment },
    { getExecutableFile, getProgramFile },
  ] = await Promise.all([
    import("#project/config/index"),
    import("#project/environments/index"),
    import("#batiment/roles/index"),
  ]);

  const config = await loadConfig();

  const [{ active, dirs }, { scripts: roles = noRoles }] = await Promise.all([
    discoverEnvironment(config, "scripts"),
    config.resolve("environmentRoles"),
  ]);

  const program = getProgramFile(roles);

  if (!active || program === undefined) {
    return [];
  }

  const load = directorySource({
    directories: dirs.map((dir) => {
      return join(config.context.root, dir);
    }),
    entry: program,
    executable: getExecutableFile(roles),
    conditions: [nodeCondition],
    shadowable: true,
  });

  return load();
}

/**
 * Declares the loader of the project's scripts: a command per directory of its
 * scripts environment's directories holding a program, by the files of its
 * `program` and `executable` roles, loading the project's config only once
 * called, its executables resolving modules under engrenage's Node condition;
 * shadowable, so a command engrenage provides keeps its name. Without a `program`
 * role the environment holds no script.
 *
 * @pure
 */
export function scriptsSource(): CommandLoader {
  return loadScripts;
}
