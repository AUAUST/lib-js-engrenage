/**
 * What a structure directory is; a `directory` is one of several a namespace
 * spans, a `mirror` a `tests` directory mirroring another environment's.
 *
 * @experimental
 */
export type StructureKind =
  | "namespace"
  | "directory"
  | "domain"
  | "role"
  | "mirror"
  | "unclassified";
