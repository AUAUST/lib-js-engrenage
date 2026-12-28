import type { EffectCeilings } from "#batiment/effects";
import type { ResolvedMemberFields } from "#batiment/scopes";
import type { CardinalityViolation } from "#batiment/structure/types/CardinalityViolation.ts";
import type { StrayFile } from "#batiment/structure/types/StrayFile.ts";
import type { StructureKind } from "#batiment/structure/types/StructureKind.ts";
import type { StructureMirror } from "#batiment/structure/types/StructureMirror.ts";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { StructureSource } from "#batiment/structure/types/StructureSource.ts";
import type { UnclassifiedReason } from "#batiment/structure/types/UnclassifiedReason.ts";
import type { Directory, File, Globs } from "#types";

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
  /**
   * Whether a `directory` node addresses what it holds under its name.
   */
  readonly qualified?: true;
  readonly public?: boolean;
  readonly collects?: readonly string[];
  readonly publicRoles?: readonly string[];
  /**
   * The opt-in roles the member enables for its root files and its subtree.
   */
  readonly enabledRoles?: readonly string[];
  /**
   * The fields extensions contribute to the member, by name; only domains,
   * namespaces and their directories take some.
   */
  readonly contributed?: ResolvedMemberFields;
  readonly purpose?: string;
  readonly debt?: string;
  readonly effects?: EffectCeilings;
  readonly mirror?: StructureMirror;
  readonly reason?: UnclassifiedReason;
  /**
   * The files it holds that match no role, metafiles aside.
   */
  readonly strays?: readonly StrayFile[];
  readonly roleFiles?: Readonly<Record<string, readonly File[]>>;
  readonly cardinality?: readonly CardinalityViolation[];
  readonly fileNames?: Readonly<Record<string, Globs>>;
  readonly children: readonly StructureNode[];
}
