import type { Directory } from "#types/Directory.ts";

/**
 * A structure node above a file: its top-level namespace, the namespace's
 * directory holding it, then each namespace and domain down to it.
 */
export interface LineageMember {
  readonly path: Directory;
  readonly kind: "namespace" | "directory" | "domain";
  /**
   * Its index among its parent's layers.
   */
  readonly layer: number | undefined;
  /**
   * The layers it orders its children into.
   */
  readonly layers: readonly string[] | undefined;
  /**
   * Whether its children never import each other.
   */
  readonly isolated: boolean;
}
