import type { StructureDiagnostic } from "#batiment/report";
import type {
  NamespaceStructure,
  WalkedNamespace,
} from "#batiment/structure/types";

/**
 * Gives a walked namespace's files their public addresses, those other packages
 * import them by, with the findings on them.
 */
export type AddressResolver = (namespace: WalkedNamespace) => {
  readonly entries: NamespaceStructure["entries"];
  readonly diagnostics: readonly StructureDiagnostic[];
};
