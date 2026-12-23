import type { FieldSources } from "#batiment/structure/types/FieldSources.ts";
import type { NamespaceStructure } from "#batiment/structure/types/NamespaceStructure.ts";
import type { Directory } from "#types";

/**
 * A top-level namespace once walked, before its files have public addresses.
 */
export interface WalkedNamespace extends Omit<
  NamespaceStructure,
  "entries" | "unreached" | "diagnostics"
> {
  /**
   * The namespace ID findings name.
   */
  readonly id: string;
  /**
   * Where the domain at `path` sets its fields, `undefined` when it sets none.
   */
  sourcesOf(path: Directory): FieldSources | undefined;
}
