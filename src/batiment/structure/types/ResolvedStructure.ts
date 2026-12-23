import type { NamespaceStructure } from "#batiment/structure/types/NamespaceStructure.ts";

/**
 * The structure of each top-level namespace, by name for one scope, by namespace
 * ID for several; `undefined` for one whose structure is disabled or whose
 * directories do not exist.
 *
 * @experimental
 */
export type ResolvedStructure = Readonly<
  Record<string, NamespaceStructure | undefined>
>;
