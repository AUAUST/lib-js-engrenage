import type { Extension } from "#project/config/types/Extension.ts";
import type { Directory } from "#types";

type Slots = NonNullable<NonNullable<Extension["owns"]>["slots"]>;

/**
 * An extension of engrenage's own, which may offer slots another package declares.
 */
export interface BuiltinExtension extends Extension {
  /**
   * The slots as the packages installed at `root` declare them, each replacing
   * that of `owns.slots`.
   */
  loadPackageSlots?(root: Directory): Promise<Slots>;
}
