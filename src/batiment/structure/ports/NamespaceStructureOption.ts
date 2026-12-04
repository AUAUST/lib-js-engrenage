import type { Role } from "#batiment/roles/index.ts";
import type { NamespaceDeclaration } from "#batiment/scopes/index.ts";
import type { Directory } from "#types/Directory.ts";

/**
 * The structure option an environment resolves to: disabled, or the roles, layout
 * and declarations its walk applies.
 */
export type NamespaceStructureOption =
  | { readonly enabled: false }
  | {
      readonly enabled: true;
      readonly roles?: readonly Role[];
      readonly omitRoles?: readonly string[];
      readonly layout?: string;
      readonly mirror?: boolean;
      readonly structure: NamespaceDeclaration;
      readonly optOut: readonly Directory[];
      readonly strictness: "strict" | "loose";
    };
