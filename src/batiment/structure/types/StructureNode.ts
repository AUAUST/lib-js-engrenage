import type { EffectCeilings } from "#batiment/effects/index.ts";
import type { ReexportMode } from "#batiment/roles/index.ts";
import type { CardinalityViolation } from "#batiment/structure/types/CardinalityViolation.ts";
import type { StructureKind } from "#batiment/structure/types/StructureKind.ts";
import type { StructureMirror } from "#batiment/structure/types/StructureMirror.ts";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { StructureSource } from "#batiment/structure/types/StructureSource.ts";
import type { UnclassifiedReason } from "#batiment/structure/types/UnclassifiedReason.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * One directory of an environment's structure, with the options its declaration
 * or inference sets and the violations it holds, as `cardinality` or `reason`.
 *
 * @experimental
 */
export interface StructureNode {
  readonly path: Directory;
  readonly name: string;
  readonly kind: StructureKind;
  readonly source: StructureSource;
  readonly role?: string;
  readonly layers?: readonly string[];
  readonly layer?: number;
  readonly relation?: StructureRelation;
  // @debt named `childKind` because `children` holds the child nodes, so the node field and the namespace option `children` it carries differ in name
  readonly childKind?: "domains";
  readonly group?: true;
  readonly public?: boolean;
  readonly specifier?: string;
  readonly exports?: Readonly<Record<string, File>>;
  readonly internals?: boolean;
  readonly reexport?: readonly ReexportMode[];
  readonly collects?: readonly string[];
  readonly publicRoles?: readonly string[];
  readonly purpose?: string;
  readonly debt?: string;
  readonly effects?: EffectCeilings;
  readonly mirror?: StructureMirror;
  readonly reason?: UnclassifiedReason;
  readonly strays?: readonly Directory[];
  readonly roleFiles?: Readonly<Record<string, readonly File[]>>;
  readonly cardinality?: readonly CardinalityViolation[];
  readonly fileNames?: Readonly<Record<string, Globs>>;
  readonly children: readonly StructureNode[];
}
