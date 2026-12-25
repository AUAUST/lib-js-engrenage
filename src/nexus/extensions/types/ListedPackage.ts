import type { EntryShape } from "#nexus/extensions/types/EntryShape.ts";
import type { PackageName } from "#types";

/**
 * A package a config lists, standing for an extension.
 */
export interface ListedPackage {
  readonly name: PackageName;
  /**
   * Root of the package, slash-terminated.
   */
  readonly root: URL;
  /**
   * The flags it states as `true`.
   */
  readonly flags: readonly string[];
  /**
   * The entries it states, by slot.
   */
  readonly contributes: Readonly<Record<string, readonly EntryShape[]>>;
}
