import { basename, extname } from "node:path";

import { camel } from "@auaust/toolkit";
import { filter, flatMap } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import { defaultBinding } from "#tools/typescript/constants";
import type { BarrelExport, BarrelModule } from "#tools/typescript/types";
import type { File } from "#types";

function getModuleName(file: File): string {
  return basename(file, extname(file));
}

function isDefaultExport({ contract }: BarrelModule): boolean {
  return !contract.typeOnly && contract.exports.values === "default";
}

function listCollidingDefaults(modules: readonly BarrelModule[]): Set<string> {
  const seen = new Set<string>();
  const colliding = new Set<string>();

  for (const module of filter(modules, isDefaultExport)) {
    const name = getModuleName(module.file);

    if (!addIfAbsent(seen, name)) {
      colliding.add(name);
    }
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

/**
 * The exports a barrel makes of `modules`, by their role's contract; defaults of
 * one name take their domain's instead.
 */
export function listModuleExports(
  modules: readonly BarrelModule[],
): BarrelExport[] {
  const colliding = listCollidingDefaults(modules);

  return flatMap(modules, (module) => exportModule(module, colliding));
}
