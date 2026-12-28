import type { EntryShape } from "@auaust/nexus/extensions";

/**
 * A file recording which dependencies the project installs, whose change reruns
 * the generators set to read them.
 *
 * @experimental
 */
export interface DependencyFileEntry extends EntryShape {
  /**
   * The resource key of the file, unique within the slot.
   */
  readonly name: string;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "generators.dependencies": DependencyFileEntry;
    }
  }
}
