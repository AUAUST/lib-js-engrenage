import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import { renderBarrel } from "#tools/typescript/operations/renderBarrel.ts";
import { listSubpathImports } from "#tools/typescript/utils/listSubpathImports.ts";
import type { LoadedConfig } from "#project/config";
import type { SubpathImports } from "#project/package";
import type { BarrelExportsEntry } from "#tools/typescript/ports";
import type { BarrelExport, BarrelPlan } from "#tools/typescript/types";
import type { File } from "#types";

async function resolveSubpathImports(
  config: LoadedConfig,
): Promise<SubpathImports> {
  const { scopeDir } = config.context;

  const aliases = getOwn(await config.resolve("aliases.scopes"), scopeDir);

  if (aliases === undefined) {
    throw new Error(`The scope ${scopeDir} has no alias table`);
  }

  const { enabled, global, src } = aliases;

  if (enabled) {
    return listSubpathImports([...global, ...src]);
  }

  const { imports } = await config.resolve("packageJson");

  return imports;
}

export async function createBarrelRenderer(config: LoadedConfig) {
  const [imports, contributions] = await awaitAll([
    resolveSubpathImports(config),
    config.context.registry.contributions("barrels.exports", config),
  ]);

  // @debt a slot's type reaches a program only when some file imports the port declaring it, so the entry type is named here for tsconfigs whose files never import it otherwise
  const resolvers = await awaitAll(
    map(contributions, async ({ entry }: { entry: BarrelExportsEntry }) => {
      return { name: entry.name, resolve: await loadLazy(entry) };
    }),
  );

  return function render(
    plan: BarrelPlan,
    spreads: ReadonlyMap<File, readonly BarrelExport[]>,
  ) {
    return renderBarrel({
      plan,
      config,
      imports,
      resolvers,
      spreads,
    });
  };
}
