import type { DeclaredNamespace } from "#batiment/structure/index.ts";

export interface NamespaceDeclarations extends Omit<
  DeclaredNamespace,
  "dirs" | "active" | "read"
> {}
