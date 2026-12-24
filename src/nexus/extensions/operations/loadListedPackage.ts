import { map } from "@auaust/toolkit/array";

import { packageNamePattern } from "#nexus/extensions/constants";
import { loadPackageContributions } from "#nexus/extensions/utils/loadPackageContributions.ts";
import type {
  ExtensionShape,
  InstalledPackage,
  ListedPackage,
} from "#nexus/extensions/types";
import type { PackageName } from "#types";

/**
 * The package `name` a project lists, with the entries it states for the slots
 * `extensions` open to packages.
 *
 * @throws {Error} The package is not installed, or the package states nothing a
 * slot reads or an invalid payload.
 */
export async function loadListedPackage(
  name: PackageName,
  {
    find,
    source,
    extensions,
    statement,
  }: {
    /**
     * Finds the package in the project, `undefined` when it is not installed.
     */
    find(name: PackageName): Promise<InstalledPackage | undefined>;
    /**
     * The config listing the package, named in errors.
     */
    source: string;
    extensions: readonly ExtensionShape[];
    /**
     * Where the config states what it takes of the package, if it does.
     */
    statement: string | undefined;
  },
): Promise<ListedPackage> {
  const found = packageNamePattern.test(name) ? await find(name) : undefined;

  if (found === undefined) {
    const names = map(extensions, (extension) => extension.name);

    throw new Error(
      statement === undefined
        ? `Package "${name}", listed in the extensions of ${source}, is not installed; install it, or remove it from there`
        : `${statement} in ${source} names neither a registered extension nor an installed package; registered extensions: ${names.join(", ")}`,
    );
  }

  return {
    name,
    root: found.root,
    contributes: await loadPackageContributions(name, {
      extensions,
      slotKind: "slots",
      locate: found.locate,
    }),
  };
}
