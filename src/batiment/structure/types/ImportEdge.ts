import type { Entity } from "#batiment/structure/types/Entity.ts";
import type { ImportKind } from "#batiment/structure/types/ImportKind.ts";
import type { ResolvedSpecifier } from "#batiment/structure/types/ResolvedSpecifier.ts";
import type { Directory, File } from "#types";

/**
 * One import of a file, with its importer's and target's places in the structure,
 * each `undefined` outside it.
 */
export interface ImportEdge {
  readonly file: File;
  readonly importer: Entity | undefined;
  /**
   * The scope holding the importing file; `undefined` outside the project.
   */
  readonly scope: Directory | undefined;
  readonly specifier: string;
  readonly resolved: ResolvedSpecifier | undefined;
  readonly targetFile: File | undefined;
  readonly target: Entity | undefined;
  /**
   * The scope the specifier names or the target file lies in; `undefined` for
   * the own package name and outside the project.
   */
  readonly targetScope: Directory | undefined;
  readonly kind: ImportKind;
}
