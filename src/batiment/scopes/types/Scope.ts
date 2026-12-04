import type { NamespaceInstance } from "#batiment/scopes/types/NamespaceInstance.ts";
import type { Directory } from "#types";

export interface Scope {
  readonly key: string;
  readonly dir: Directory;
  readonly parent: string | undefined;
  readonly purpose?: string;
  readonly debt?: string;
  readonly namespaces: readonly NamespaceInstance[];
}
