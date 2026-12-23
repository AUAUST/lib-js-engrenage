import { freeze } from "@auaust/toolkit/object";

import type { BoundaryCause } from "#batiment/structure";

/**
 * Report message of each import boundary cause, with `{{placeholder}}` data.
 */
export const boundaryMessages = freeze({
  higherLayer: "`{{domain}}` imports `{{targetDomain}}`; {{order}}. Move the code down, or inject it.",
  isolatedPeer: "`{{domain}}` imports `{{targetDomain}}`; peers of the isolated `{{boundary}}` never import each other. Move the shared code to `{{boundary}}` or lower.",
  privateRole: "`{{file}}` imports `{{target}}`, private to `{{boundary}}`. Import it from {{fix}}.",
  ownIndex: "A module of `{{domain}}` imports `{{specifier}}`. Import the role module directly.",
  typeOnly: "`{{module}}` is type-only; use `import type`.",
  globalRole: "`{{file}}` belongs to a global role; global roles import domains only with `import type`.",
  entrySurface: "`{{file}}` is a package entry; it re-exports only the index and public roles of `{{domain}}`.",
  namespace: "`{{path}}` imports `{{targetPath}}`; `{{namespace}}` never imports {{category}}.",
  namespaceDirectory: "`{{path}}` imports `{{targetPath}}`; `{{namespace}}` imports only {{directories}} of `{{targetNamespace}}`.",
  rootEntry: "`{{path}}` imports `{{targetPath}}`; only the environment's root executable imports its root file.",
  testVariant: "`{{path}}` imports `{{specifier}}`; {{variantReach}}. Move the case to {{variantMove}}.",
  scope: "`{{scope}}` imports `{{targetScope}}`, not a declared dependency of `{{scope}}`.",
  innerScope: "`{{scope}}` imports `{{targetScope}}`, a scope inside it. Move the shared code to `{{scope}}`.",
  scopePath: "`{{scope}}` reaches `{{targetScope}}` through `{{specifier}}`; import it by package name, declared as a dependency.",
  unexportedSubpath: "`{{specifier}}` names a subpath `{{targetScope}}` does not export.",
  selfImport: "`{{path}}` imports itself.",
  relativePath: "Import {{fix}} instead of `{{specifier}}`.",
  unknownPath: "`{{unknown}}` is not in the structure map; if you just created it, reload the editor window.",
  unclassifiedPath: "`{{unknown}}` sits in `{{unclassified}}`, a directory the structure leaves unclassified; classify it.",
} as const satisfies Record<BoundaryCause, string>);
