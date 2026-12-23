import type { Lazy } from "#foundation/modules";
import type { EntryShape } from "#nexus/extensions/types/EntryShape.ts";

/**
 * The entry a listed package gets in a slot reading a module of its own.
 */
export interface ModuleEntry extends EntryShape, Lazy<unknown> {
  /**
   * Specifier the project imports the module by.
   */
  readonly specifier: string;
}
