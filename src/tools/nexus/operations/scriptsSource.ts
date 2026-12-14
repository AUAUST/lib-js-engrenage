import { assign } from "@auaust/toolkit/object";

import { directorySource, type CommandLoader } from "#nexus/cli";
import { loadRunConfig } from "#tools/nexus/operations/loadRunConfig.ts";
import { resolveScriptsLayout } from "#tools/nexus/operations/resolveScriptsLayout.ts";

async function loadScripts(): ReturnType<CommandLoader> {
  const layout = await resolveScriptsLayout(
    await loadRunConfig({ validated: false }),
  );

  if (layout === undefined) {
    return [];
  }

  const load = directorySource({
    ...layout,
    shadowable: true,
    plumbing: true,
  });

  return load();
}

/**
 * Declares the loader of the project's scripts: a command per program of the
 * scripts layout, loading the config once called; shadowable, so a command
 * engrenage provides keeps its name; plumbing, which help lists on `--plumbing`.
 * None without a `program` role.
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
