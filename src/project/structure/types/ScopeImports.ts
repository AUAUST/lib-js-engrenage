import type { Alias } from "#batiment/structure/index.ts";
import type { PackageName } from "#types/PackageName.ts";

/**
 * What a scope's importers resolve their specifiers against, and what other
 * scopes reach by its package name.
 */
export interface ScopeImports {
  /**
   * Generated aliases, then those only its `package.json` `imports` declares;
   * keys and targets relative to the scope.
   */
  readonly aliases: readonly Alias[];
  readonly packageName?: PackageName | undefined;
  /**
   * Each subpath key of its `package.json` `exports`, `*` patterns included,
   * with whether it has a target; `undefined` exposes every subpath.
   */
  readonly exports?: Readonly<Record<string, boolean>> | undefined;
}
