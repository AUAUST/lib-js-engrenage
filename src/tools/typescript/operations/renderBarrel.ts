import { array, boolean, exactOptional, pipe, readonly, string } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";
import { findIndex, map, toSorted } from "@auaust/toolkit/array";

import { validate } from "#foundation/options";
import { relativeToScope, type LoadedConfig } from "#project/config";
import { exportGroups } from "#project/format";
import { checkBarrelExports } from "#tools/typescript/utils/checkBarrelExports.ts";
import { compareNaturally } from "#tools/typescript/utils/compareNaturally.ts";
import { listModuleExports } from "#tools/typescript/utils/listModuleExports.ts";
import { resolveImportSpecifier } from "#tools/typescript/utils/resolveImportSpecifier.ts";
import type { SubpathImports } from "#project/package";
import type { BarrelExportsResolver } from "#tools/typescript/ports";
import type { BarrelExport, BarrelPlan } from "#tools/typescript/types";
import type { File } from "#types";

const barrelExportsSchema = pipe(
  array(
    closedObjectSchema({
      file: string(),
      binding: exactOptional(string()),
      name: exactOptional(string()),
      typeOnly: exactOptional(boolean()),
    }),
  ),
  readonly(),
);

function getGroupIndex({ binding, typeOnly }: BarrelExport): number {
  return findIndex(exportGroups, (group) => {
    return (
      group.typeOnly === (typeOnly === true) &&
      group.wildcard === (binding === undefined)
    );
  });
}

function renderExport(exported: BarrelExport, specifier: string): string {
  const type = exported.typeOnly === true ? "type " : "";
  const { binding, name } = exported;

  if (binding === undefined) {
    const namespace = name === undefined ? "" : ` as ${name}`;

    return `export ${type}*${namespace} from "${specifier}";`;
  }

  const alias = name === undefined || name === binding
    ? binding
    : `${binding} as ${name}`;

  return `export ${type}{ ${alias} } from "${specifier}";`;
}

export async function renderBarrel({
  plan,
  config,
  imports,
  resolvers,
  spreads,
}: {
  plan: BarrelPlan;
  config: LoadedConfig;
  imports: SubpathImports;
  resolvers: readonly {
    readonly name: string;
    readonly resolve: BarrelExportsResolver;
  }[];
  spreads: ReadonlyMap<File, readonly BarrelExport[]>;
}): Promise<{
  lines: readonly string[];
  exports: readonly BarrelExport[];
}> {
  let exports: readonly BarrelExport[] = [
    ...listModuleExports(plan.modules),
    ...plan.reexports,
  ];

  for (const { name, resolve } of resolvers) {
    exports = validate(
      barrelExportsSchema,
      await resolve(plan.node, exports, config),
      `the exports "${name}" returns for ${plan.file}`,
    );
  }

  checkBarrelExports(exports, spreads, plan.file);

  const rendered = map(exports, (exported) => {
    return {
      exported,
      specifier: resolveImportSpecifier(
        imports,
        relativeToScope(config.context, exported.file),
      ),
    };
  });

  const sorted = toSorted(rendered, (left, right) => {
    return (
      getGroupIndex(left.exported) - getGroupIndex(right.exported) ||
      compareNaturally(left.specifier, right.specifier) ||
      compareNaturally(
        left.exported.binding ?? "",
        right.exported.binding ?? "",
      ) ||
      compareNaturally(left.exported.name ?? "", right.exported.name ?? "")
    );
  });

  return {
    lines: map(sorted, ({ exported, specifier }) => {
      return renderExport(exported, specifier);
    }),
    exports,
  };
}
