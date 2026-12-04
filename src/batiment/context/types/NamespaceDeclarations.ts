import type { DeclaredNamespace } from "#batiment/structure";

export interface NamespaceDeclarations extends Omit<
  DeclaredNamespace,
  "dirs" | "active" | "read"
> {}
