import type { EntryShape } from "@auaust/nexus/extensions";

import type { Directories, Globs } from "#types";

/**
 * A top-level namespace any extension or listed package places in each scope it
 * is active in, inactive where the scope holds none of its files.
 */
export interface NamespacePlacementEntry extends EntryShape {
  /**
   * Names the namespace and its environment, the key the project overrides
   * the placement by.
   */
  readonly name: string;
  /**
   * Describes the namespace's files as an import category in the project map.
   */
  readonly title: string;
  /**
   * Names the environment preset the namespace's files run by.
   */
  readonly preset: string;
  /**
   * Names the namespace kind.
   *
   * @default the one `preset` names
   */
  readonly kind?: string | undefined;
  /**
   * The directories of the namespace, relative to the scope; `files` unset,
   * it is required.
   */
  readonly dirs?: Directories | undefined;
  /**
   * Globs, matched at the scope's root, of the namespace's root files.
   */
  readonly files?: Globs | undefined;
}
