import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listBuiltinExtensions } from "#project/config/operations/listBuiltinExtensions.ts";
import type { Extension, MissingSlotPackage } from "#project/config/types";
import type { Directory } from "#types";

/**
 * Engrenage's own extensions, a slot another package declares being as the
 * project at `root` has that package installed, with those of that package, and
 * the packages it lacks.
 *
 * @throws {Error} An installed package does not declare the slot it should.
 */
export async function loadBuiltinExtensions(root: Directory): Promise<{
  readonly builtins: readonly Extension[];
  readonly missing: readonly MissingSlotPackage[];
}> {
  const missing: MissingSlotPackage[] = [];

  const builtins = await awaitAll(
    map(
      listBuiltinExtensions(),
      async ({
        loadPackageSlots,
        ...extension
      }): Promise<readonly Extension[]> => {
        const loaded = await loadPackageSlots?.(root);

        if (loaded === undefined) {
          return [extension];
        }

        if ("missing" in loaded) {
          missing.push(loaded.missing);

          return [extension];
        }

        return [
          {
            ...extension,
            owns: {
              ...extension.owns,
              slots: {
                ...extension.owns?.slots,
                ...loaded.slots,
              },
            },
          },
          ...loaded.extensions,
        ];
      },
    ),
  );

  return { builtins: flat(builtins), missing };
}
