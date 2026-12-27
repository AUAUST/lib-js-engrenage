import { listBuiltinExtensions } from "#project/config/operations/listBuiltinExtensions.ts";
import type { Extension } from "#project/config/types";
import type { Directory } from "#types";

/**
 * Engrenage's own extensions, a slot another package declares being as the
 * project at `root` has that package installed.
 *
 * @throws {Error} An installed package does not declare the slot it should.
 */
export async function loadBuiltinExtensions(
  root: Directory,
): Promise<readonly Extension[]> {
  return Promise.all(
    listBuiltinExtensions().map(
      async ({ loadPackageSlots, ...extension }): Promise<Extension> => {
        return loadPackageSlots === undefined
          ? extension
          : {
              ...extension,
              owns: {
                ...extension.owns,
                slots: {
                  ...extension.owns?.slots,
                  ...(await loadPackageSlots(root)),
                },
              },
            };
      },
    ),
  );
}
