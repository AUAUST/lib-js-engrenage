import type { Entity } from "#batiment/structure/types/Entity.ts";
import type { ImportKind } from "#batiment/structure/types/ImportKind.ts";
import type { ResolvedSpecifier } from "#batiment/structure/types/ResolvedSpecifier.ts";
import type { File } from "#types/File.ts";

/**
 * One import of a file, with its importer's and target's places in the structure,
 * each `undefined` outside it.
 */
export interface ImportEdge {
  readonly file: File;
  readonly importer: Entity | undefined;
  readonly specifier: string;
  readonly resolved: ResolvedSpecifier | undefined;
  readonly targetFile: File | undefined;
  readonly target: Entity | undefined;
  readonly kind: ImportKind;
}
