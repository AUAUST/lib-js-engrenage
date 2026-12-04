import type { Alias } from "#batiment/structure/types/Alias.ts";
import type { Directory } from "#types/Directory.ts";

export type ResolvedSpecifier =
  | { readonly kind: "relative"; readonly path: string }
  | {
      readonly kind: "alias";
      readonly path: string;
      readonly alias: Alias;
      /**
       * The path the alias expands the specifier to, before the module
       * candidates are tried.
       */
      readonly expanded: string;
    }
  | { readonly kind: "self"; readonly subpath: string }
  | {
      readonly kind: "scope";
      readonly scope: Directory;
      readonly subpath: string;
      readonly exported: boolean;
    }
  | { readonly kind: "package"; readonly name: string };
