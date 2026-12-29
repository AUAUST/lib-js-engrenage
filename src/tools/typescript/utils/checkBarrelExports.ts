import { flatMap } from "@auaust/toolkit/array";

import { defaultBinding, identifierPattern } from "#tools/typescript/constants";
import type { BarrelExport } from "#tools/typescript/types";
import type { File } from "#types";

interface NameClaim {
  readonly name: string;
  readonly file: File;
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
  return flatMap(exports, (exported) => {
    const name = getExportedName(exported);

    if (name !== undefined) {
      return { name, file: exported.file };
    }

    return flatMap(spreads.get(exported.file) ?? [], (spread) => {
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

/**
 * Checks that the exports of the barrel `barrel` can be written, reading the
 * names a wildcard gives from `spreads`, by file.
 *
 * @throws {Error} A name is no identifier, or two files export it.
 */
export function checkBarrelExports(
  exports: readonly BarrelExport[],
  spreads: ReadonlyMap<File, readonly BarrelExport[]>,
  barrel: File,
): void {
  assertIdentifiers(exports, barrel);

  assertDistinctNames(claimNames(exports, spreads), barrel);
}
