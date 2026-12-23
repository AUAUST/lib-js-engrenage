import type { Lazy } from "#foundation/modules";
import type { EntryShape } from "#nexus/extensions/types/EntryShape.ts";

/**
 * The entry a listed package gets in a slot reading a module of its own.
 */
export interface ModuleEntry extends EntryShape, Lazy<unknown> {
  /**
   * Name of the listed package, by which `isModuleEntry` tells this entry from
   * an extension object's.
   */
  readonly package: string;
  /**
   * Specifier the project imports the module by.
   */
  readonly specifier: string;
}
