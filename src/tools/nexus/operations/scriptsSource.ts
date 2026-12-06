import { join } from "node:path";

import { assign } from "@auaust/toolkit/object";

import { noRoles } from "#batiment/roles/constants";
import { directorySource, type CommandLoader } from "#nexus/cli";
import { loadRunConfig } from "#tools/nexus/operations/loadRunConfig.ts";

async function loadScripts(): ReturnType<CommandLoader> {
  const [
    { discoverEnvironment },
    { getExecutableFile, getProgramFile },
  ] = await Promise.all([
    import("#project/environments"),
    import("#batiment/roles"),
  ]);

  const config = await loadRunConfig({ validated: false });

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
    shadowable: true,
    plumbing: true,
  });

  return load();
}

/**
 * Declares the loader of the project's scripts: a command per scripts
 * environment directory holding its `program` role file, with its `executable`
 * role file, loading the config once called; shadowable, so a command engrenage
 * provides keeps its name; plumbing, which help lists on `--plumbing`. None
 * without a `program` role.
 *
 * @pure
 */
export function scriptsSource(): CommandLoader {
  return assign(
    () => {
      return loadScripts();
    },
    { label: "scripts" },
  );
}
