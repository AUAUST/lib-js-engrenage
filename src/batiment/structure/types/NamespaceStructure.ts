import type { StructureDiagnostic } from "#batiment/report";
import type { ResolvedRoles } from "#batiment/roles";
import type { Layout } from "#batiment/structure/ports";
import type { NamespaceFileNames } from "#batiment/structure/types/NamespaceFileNames.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";
import type { StructureRole } from "#batiment/structure/types/StructureRole.ts";
import type { Directories, Directory, File } from "#types";

/**
 * The classified directory tree of one top-level namespace.
 *
 * @experimental
 */
export interface NamespaceStructure extends NamespaceFileNames {
  readonly name: string;
  readonly dirs: Directories;
  /**
   * Whether an unclassified directory is a violation, or counts as a domain,
   * or a mirror in `tests`.
   */
  readonly strictness: "strict" | "loose";
  /**
   * The layout shaping the tree, absent for the namespace and domain walk.
   */
  readonly layout?: Layout;
  /**
   * A namespace gathering every directory of `dirs`.
   */
  readonly root: StructureNode;
  readonly unclassified: readonly StructureNode[];
  /**
   * Every role the walk met, by name.
   */
  readonly roles: Readonly<Record<string, StructureRole>>;
  /**
   * The roles classifying each walked directory's files, opt-in ones its enclosing
   * namespaces, domains and structured roles enable included.
   */
  readonly rolesIn: Readonly<Record<Directory, ResolvedRoles>>;
  /**
   * Each namespace or domain the config or metafiles declare where the walk
   * builds no node, a violation under either strictness.
   */
  readonly unreached: readonly {
    readonly path: string;
    readonly kind: "namespace" | "domain";
    /**
     * Whether the config declares it.
     */
    readonly config: boolean;
    /**
     * The metafiles declaring it.
     */
    readonly files: readonly File[];
  }[];
  /**
   * The file at each public address, empty when the scope has no address resolver.
   */
  readonly entries: Readonly<Record<string, File>>;
  readonly diagnostics: readonly StructureDiagnostic[];
}
