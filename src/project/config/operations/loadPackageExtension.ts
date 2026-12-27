import { loadListedPackage } from "@auaust/nexus/extensions";
import { join, map } from "@auaust/toolkit/array";

import { findInstalledPackage } from "#foundation/data";
import type { Extension, MissingSlotPackage } from "#project/config/types";
import type { Directory, PackageName } from "#types";

/**
 * The extension the installed package `name`, which the config `source` lists,
 * states for the slots `extensions` open to packages; `missing` are the packages
 * whose slots are closed for not being installed.
 *
 * @throws {Error} The package is not installed, or states nothing a slot reads
 * or an invalid payload.
 */
export async function loadPackageExtension(
  name: PackageName,
  {
    root,
    source,
    extensions,
    missing,
    statement,
  }: {
    root: Directory;
    source: string;
    extensions: readonly Extension[];
    missing: readonly MissingSlotPackage[];
    /**
     * Where the config states what it takes of the package, if it does.
     */
    statement: string | undefined;
  },
): Promise<Extension> {
  const absentPaths = new Set<string>();

  let isRead = false;

  try {
    const loaded = await loadListedPackage(name, {
      async find(listed) {
        const found = await findInstalledPackage(listed, { root, source });

        return (
          found && {
            ...found,
            root: found.root.href,
            async locate(path) {
              const located = await found.locate(path);

              if (located === undefined) {
                absentPaths.add(`./${path}`);
              } else {
                isRead = true;
              }

              return located;
            },
          }
        );
      },
      source,
      extensions,
      statement,
    });

    return { ...loaded, root: new URL(loaded.root) };
  } catch (cause) {
    if (isRead || absentPaths.size === 0 || missing.length === 0) {
      throw cause;
    }

    const reasons = map(missing, (lacking) => {
      return `${lacking.name} is not installed, and ${lacking.reads} need it: install it, or remove "${name}" from \`extensions\``;
    });

    throw new Error(
      `Package "${name}", listed in the extensions of ${source}, exports none of the paths engrenage reads here, or maps them to missing files: ${join([...absentPaths], ", ")}\n${join(reasons, "\n")}`,
      { cause },
    );
  }
}
