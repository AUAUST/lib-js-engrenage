/**
 * The violation a structure diagnostic reports, each code named after it: those
 * of the structure check, the walk, the scope tree and environment placements.
 * The diagnostic's `message` states the case.
 *
 * @experimental
 */
export type StructureDiagnosticCode =
  | "unclassified"
  | "cardinality"
  | "unreached"
  | "missing-purpose"
  | "import-cycle"
  | "unreadable-metafile"
  | "invalid-metafile"
  | "metafile-field-conflict"
  | "shared-metafile-directory"
  | "domain-metafile-at-root"
  | "mirrored-metafile"
  | "config-metafile-conflict"
  | "config-metafile-kind"
  | "domain-glob-namespace"
  | "children-domains-namespace"
  | "directories-root-children"
  | "directories-root-roles"
  | "unknown-directory-layer"
  | "nested-namespace-directory"
  | "shared-structure-path"
  | "qualified-address-collision"
  | "private-domain-entry"
  | "private-domain-exports"
  | "collected-role-not-public"
  | "unknown-public-role"
  | "shared-specifier"
  | "shared-tests-root-key"
  | "unlisted-layout-entry"
  | "missing-layout-entry"
  | "workspace-in-namespace"
  | "workspace-namespace-name"
  | "nested-workspace"
  | "missing-workspace"
  | "unmatched-workspace"
  | "misplaced-environment-metafile"
  | "unknown-namespace-kind"
  | "unknown-import-target"
  | "sealed-import-target"
  | "unknown-import-directory"
  | "unknown-environment"
  | "environment-placement-conflict";
