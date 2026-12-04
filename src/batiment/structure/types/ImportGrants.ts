import type { ImportCategory } from "#batiment/structure/types/ImportCategory.ts";
import type { Directories } from "#types/Directories.ts";

/**
 * The import boundaries between the top-level namespaces of a project.
 */
export interface ImportGrants {
  readonly published: boolean;
  /**
   * The import categories each namespace may not import, by ID.
   */
  readonly namespaces: Readonly<
    Partial<Record<string, readonly ImportCategory[]>>
  >;
  readonly elements: readonly string[];
  /**
   * The root namespaces holding the package entries, whose files form the
   * `internal-aliases` category.
   */
  readonly entries: readonly string[];
  readonly surface: Readonly<Partial<Record<string, readonly string[]>>>;
  /**
   * By importer then target ID, the only target directories a directory-scoped
   * grant reaches; an absent grant reaches every one.
   */
  readonly directories: Readonly<
    Partial<Record<string, Readonly<Partial<Record<string, Directories>>>>>
  >;
  /**
   * The import categories each test variant may not import, by name.
   */
  readonly variants: Readonly<
    Partial<Record<string, readonly ImportCategory[]>>
  >;
  readonly scopes: ReadonlyMap<string, readonly string[]>;
}
