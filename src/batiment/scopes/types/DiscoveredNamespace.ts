import type { NamespaceImportsInput } from "#batiment/scopes/types/NamespaceImportsInput.ts";
import type { ResolvedNamespaceFields } from "#batiment/scopes/types/ResolvedNamespaceFields.ts";
import type { Directory, File } from "#types";

/**
 * The `.namespace.json` of a top-level namespace: what it sets, apart from the
 * fields extensions contribute, resolved in `contributed`.
 */
export interface DiscoveredNamespace {
  readonly dir: Directory;
  readonly file: File;
  readonly kind?: string;
  readonly imports?: NamespaceImportsInput;
  readonly purpose?: string;
  readonly debt?: string;
  readonly contributed: Partial<ResolvedNamespaceFields>;
}
