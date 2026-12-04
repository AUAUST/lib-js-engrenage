import { basename, extname } from "node:path";

import {
  array,
  boolean,
  exactOptional,
  pipe,
  readonly,
  strictObject,
  string,
} from "valibot";

import { camel } from "@auaust/toolkit";
import { toSorted } from "@auaust/toolkit/array";

import { validate } from "#foundation/options/index.ts";
import { relativeToScope, type LoadedConfig } from "#project/config/index.ts";
import { exportGroups } from "#project/format/index.ts";
import { identifierPattern } from "#tools/typescript/constants.ts";
import { compareNaturally } from "#tools/typescript/utils/compareNaturally.ts";
import { resolveImportSpecifier } from "#tools/typescript/utils/resolveImportSpecifier.ts";
import type { SubpathImports } from "#project/package/index.ts";
import type { BarrelExportsResolver } from "#tools/typescript/ports/BarrelExportsResolver.ts";
import type { BarrelExport } from "#tools/typescript/types/BarrelExport.ts";
import type { BarrelModule } from "#tools/typescript/types/BarrelModule.ts";
import type { BarrelPlan } from "#tools/typescript/types/BarrelPlan.ts";
import type { File } from "#types/File.ts";

const defaultBinding = "default";

const barrelExportsSchema = pipe(
  array(
    strictObject({
      file: string(),
      binding: exactOptional(string()),
      name: exactOptional(string()),
      typeOnly: exactOptional(boolean()),
    }),
  ),
  readonly(),
);

interface NameClaim {
  readonly name: string;
  readonly file: File;
}

function getModuleName(file: File): string {
  return basename(file, extname(file));
}

function isDefaultExport({ contract }: BarrelModule): boolean {
  return !contract.typeOnly && contract.exports.values === "default";
}

function listCollidingDefaults(modules: readonly BarrelModule[]): Set<string> {
  const seen = new Set<string>();
  const colliding = new Set<string>();

  for (const module of modules.filter(isDefaultExport)) {
    const name = getModuleName(module.file);

    if (seen.has(name)) {
      colliding.add(name);
    }

    seen.add(name);
  }

  return colliding;
}

function exportModule(
  { file, contract, domain }: BarrelModule,
  colliding: ReadonlySet<string>,
): BarrelExport[] {
  if (contract.typeOnly) {
    return [{ file, typeOnly: true }];
  }

  const name = getModuleName(file);
  const { values, types } = contract.exports;
  const listed: BarrelExport[] = [];

  switch (values) {
    case "default": {
      listed.push({
        file,
        binding: defaultBinding,
        name: colliding.has(name) ? camel(domain.replaceAll("/", " ")) : name,
      });

      break;
    }

    case "named-match": {
      listed.push({ file, binding: name });

      break;
    }

    case "none": {
      break;
    }

    case "named":
    case undefined: {
      return [{ file }];
    }
  }

  switch (types) {
    case "named-match": {
      if (values !== "named-match") {
        listed.push({
          file,
          binding: name,
          typeOnly: true,
        });
      }

      break;
    }

    case "none": {
      break;
    }

    case "named":
    case undefined: {
      listed.push({ file, typeOnly: true });

      break;
    }
  }

  return listed;
}

function getExportedName({
  binding,
  name = binding,
}: BarrelExport): string | undefined {
  return name;
}

function assertIdentifiers(exports: readonly BarrelExport[], barrel: File) {
  for (const exported of exports) {
    for (const identifier of [exported.binding, exported.name]) {
      const valid = (
        identifier === undefined ||
        identifier === defaultBinding ||
        identifierPattern.test(identifier)
      );

      if (!valid) {
        throw new Error(
          `${exported.file} cannot be exported as "${identifier}" in ${barrel}`,
        );
      }
    }
  }
}

function claimNames(
  exports: readonly BarrelExport[],
  spreads: ReadonlyMap<File, readonly BarrelExport[]>,
): NameClaim[] {
  return exports.flatMap((exported) => {
    const name = getExportedName(exported);

    if (name !== undefined) {
      return { name, file: exported.file };
    }

    return (spreads.get(exported.file) ?? []).flatMap((spread) => {
      const spreadName = getExportedName(spread);

      return spreadName === undefined
        ? []
        : { name: spreadName, file: spread.file };
    });
  });
}

function assertDistinctNames(claims: readonly NameClaim[], barrel: File) {
  const owners = new Map<string, File>();

  for (const { name, file } of claims) {
    const owner = owners.get(name);

    if (owner !== undefined) {
      throw new Error(
        `"${name}" is exported by both ${owner} and ${file} in ${barrel}`,
      );
    }

    owners.set(name, file);
  }
}

function getGroupIndex({ binding, typeOnly }: BarrelExport): number {
  return exportGroups.findIndex((group) => {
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
  const colliding = listCollidingDefaults(plan.modules);

  let exports: readonly BarrelExport[] = [
    ...plan.modules.flatMap((module) => exportModule(module, colliding)),
    ...plan.reexports,
  ];

  for (const { name, resolve } of resolvers) {
    exports = validate(
      barrelExportsSchema,
      await resolve(plan.node, exports, config),
      `the exports "${name}" returns for ${plan.file}`,
    );
  }

  assertIdentifiers(exports, plan.file);

  assertDistinctNames(claimNames(exports, spreads), plan.file);

  const rendered = exports.map((exported) => {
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
    lines: sorted.map(({ exported, specifier }) => {
      return renderExport(exported, specifier);
    }),
    exports,
  };
}
