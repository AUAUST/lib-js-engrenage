import type { NamespaceKind } from "#batiment/scopes/ports";
import type { NamespaceGrant } from "#batiment/scopes/types/NamespaceGrant.ts";
import type { ResolvedNamespaceFields } from "#batiment/scopes/types/ResolvedNamespaceFields.ts";
import type { Directories } from "#types";

/**
 * A top-level namespace of a scope, with the namespace kind giving its
 * boundary facts.
 */
export interface NamespaceInstance {
  /**
   * The namespace ID: its name, prefixed by its scope outside the root.
   */
  readonly id: string;
  /**
   * The key of the scope holding the namespace.
   */
  readonly scope: string;
  readonly name: string;
  /**
   * Describes the namespace's files as an import category in the project map.
   */
  readonly title: string;
  readonly kind: NamespaceKind;
  /**
   * Imports beyond its kind's, by namespace name, from its `.namespace.json`:
   * each an existing unsealed namespace, granted only its own directories.
   */
  readonly imports?: Readonly<Record<string, NamespaceGrant>>;
  /**
   * The runtime and constraints the namespace maps to, from the `.namespace.json`
   * of an unstructured kind's namespace.
   */
  readonly purpose?: string;
  /**
   * Why the namespace does not fit the project's Compass, from the
   * `.namespace.json` of an unstructured kind's namespace.
   */
  readonly debt?: string;
  /**
   * The fields extensions contribute, on an unstructured kind's namespace; a
   * structured one's are on its nodes.
   */
  readonly contributed?: ResolvedNamespaceFields;
  readonly dirs: Directories;
}
