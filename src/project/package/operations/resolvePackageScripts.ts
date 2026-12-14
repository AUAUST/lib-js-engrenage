import { includes } from "@auaust/toolkit/array";

import { loadLazy } from "#foundation/modules";
import type { LoadedConfig } from "#project/config";

/**
 * The command of each contributed script resolving one, or of each of `scripts`:
 * its resolved commands joined with `&&` in the slot's order.
 */
export async function resolvePackageScripts(
  config: LoadedConfig,
  scripts?: readonly string[],
): Promise<ReadonlyMap<string, string>> {
  const contributions = await config.context.registry.contributions(
    "package.scripts",
    config,
  );

  const selected = contributions.filter(({ entry }) => {
    return scripts === undefined || includes(scripts, entry.script);
  });

  const resolved = await Promise.all(
    selected.map(async ({ entry }) => {
      const resolve = await loadLazy(entry);

      return { script: entry.script, command: await resolve(config) };
    }),
  );

  const commands = new Map<string, string[]>();

  for (const { script, command } of resolved) {
    if (command !== undefined) {
      commands.set(script, [...(commands.get(script) ?? []), command]);
    }
  }

  return new Map(
    [...commands].map(([script, parts]) => {
      return [script, parts.join(" && ")];
    }),
  );
}
