import type { StructureNode, StructureOptions } from "#batiment/structure";
import type { Directory } from "#types";

type DomainDeclaration = StructureOptions["domains"][string];

/**
 * Resolves the domain each directory of a namespace declares, remembering each
 * domain's field sources for the diagnostics of later checks.
 */
export interface StructureDomainResolver {
  /**
   * The declarations matching `subpath`: the namespace it declares, the domain
   * declared for it exactly, the source of the last matching one and their
   * metadata merged in glob order.
   */
  describe(subpath: string): {
    directory: string;
    namespace: StructureOptions["namespaces"][string] | undefined;
    exact: DomainDeclaration | undefined;
    declared: DomainDeclaration["source"] | undefined;
    metadata: Partial<DomainDeclaration>;
  };
  /**
   * The node fields of the domain at `path` from its merged `metadata`: its files'
   * roles, cardinality, visibility and exports, reporting each dropped field.
   */
  metadataForDomain(
    path: Directory,
    scopes: readonly string[],
    metadata: Partial<DomainDeclaration>,
  ): Promise<Partial<StructureNode>>;
  /**
   * Where the domain at `path` declared its `collects`, `undefined` when unknown.
   */
  collectsSourceOf(
    path: Directory,
  ): DomainDeclaration["sources"]["collects"] | undefined;
}
