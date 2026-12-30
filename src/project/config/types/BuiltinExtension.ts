import type { Extension } from "#project/config/types/Extension.ts";
import type { PackageSlots } from "#project/config/types/PackageSlots.ts";
import type { Directory } from "#types";

/**
 * An extension of engrenage's own, which may offer slots another package declares.
 */
export interface BuiltinExtension extends Extension {
  /**
   * The slots of the package installed at `root`, each replacing that of
   * `owns.slots`, and its own extensions.
   */
  loadPackageSlots?(root: Directory): Promise<PackageSlots>;
}
