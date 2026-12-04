import type { NamespaceKind } from "#batiment/scopes";
import type { Directories, Globs } from "#types";

export interface NamespaceDiscovery {
  readonly dirs: Directories;
  readonly rootFiles: Globs;
  readonly active: boolean;
  /**
   * The kind the top-level namespace takes, from its `.namespace.json`
   * or its config.
   */
  readonly kind: NamespaceKind;
}
