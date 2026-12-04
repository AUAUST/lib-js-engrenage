import { getOwn } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules/index.ts";
import { renderBarrel } from "#tools/typescript/operations/renderBarrel.ts";
import { listSubpathImports } from "#tools/typescript/utils/listSubpathImports.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { SubpathImports } from "#project/package/index.ts";
import type { BarrelExportsEntry } from "#tools/typescript/ports/BarrelExportsEntry.ts";
import type { BarrelExport } from "#tools/typescript/types/BarrelExport.ts";
import type { BarrelPlan } from "#tools/typescript/types/BarrelPlan.ts";
import type { File } from "#types/File.ts";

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
  const [imports, contributions] = await Promise.all([
    resolveSubpathImports(config),
    config.context.registry.contributions("barrels.exports", config),
  ]);

  // @debt a slot's type reaches a program only when some file imports the port declaring it, so the entry type is named here for tsconfigs whose files never import it otherwise
  const resolvers = await Promise.all(
    contributions.map(async ({ entry }: { entry: BarrelExportsEntry }) => {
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
