import { filter, flat, flatMap, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { loadLazy } from "#foundation/modules";
import type { LoadedConfig } from "#project/config";
import type { ListedScript, ScriptCatalogue } from "#project/package/types";

/**
 * Resolves each active `package.scripts` contribution, or only those giving one
 * of `scripts`: a script command resolving one, and each script of a script set,
 * as `<runner> <name>`. A script command giving another script never loads.
 */
export async function listPackageScripts(
  config: LoadedConfig,
  scripts?: readonly string[],
): Promise<ScriptCatalogue> {
  const contributions = await config.context.registry.contributions(
    "package.scripts",
    config,
  );

  function isSelected(script: string): boolean {
    return scripts === undefined || includes(scripts, script);
  }

  const listed = await awaitAll(
    map(contributions, async ({ entry, extension }) => {
      if ("runner" in entry) {
        const resolve = await loadLazy(entry);

        const resolved = await resolve(config);

        return map(
          filter(resolved, ({ script }) => {
            return isSelected(script);
          }),
          ({ script, origin }): ListedScript => {
            return {
              script,
              command: `${entry.runner} ${script}`,
              promise: entry.promise,
              origin: `${origin} (${extension.name})`,
            };
          },
        );
      }

      if (!isSelected(entry.script)) {
        return [];
      }

      const resolve = await loadLazy(entry);

      const command = await resolve(config);

      if (command === undefined) {
        return [];
      }

      return [
        {
          script: entry.script,
          command,
          promise: "pnpm run <name>",
          origin: extension.name,
        } satisfies ListedScript,
      ];
    }),
  );

  const runners = flatMap(contributions, ({ entry }) => {
    return "runner" in entry ? [entry.runner] : [];
  });

  return { scripts: flat(listed), runners };
}
