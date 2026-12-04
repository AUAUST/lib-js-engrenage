export { createEnvironmentPreset } from "#batiment/environments/index.ts";
export { createNamespaceKindPreset } from "#batiment/scopes/index.ts";
export {
  declare,
  declareList,
  declareLocation,
  declareManagedList,
  declareObject,
  declareRecord,
  declareSection,
} from "#foundation/options/index.ts";
export { loadConfig, loadValidatedConfig } from "#project/config/index.ts";
export type { EnvironmentPreset } from "#batiment/environments/index.ts";
export type {
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report/index.ts";
export type {
  ReexportMode,
  RoleLocation,
  RoleLocationMember,
  RoleRules,
} from "#batiment/roles/index.ts";
export type {
  ResolvedRoleContract,
  ResolvedRoleExports,
} from "#batiment/roles/index.ts";
export type {
  InwardPolicy,
  NamespaceKind,
  NamespaceKindPreset,
  NamespaceRelation,
  TestVariant,
} from "#batiment/scopes/index.ts";
export type {
  CardinalityViolation,
  NamespaceFileNames,
  NamespaceStructure,
  ResolvedStructure,
  StructureKind,
  StructureMirror,
  StructureNode,
  StructureRelation,
  StructureReport,
  StructureRole,
  StructureSource,
  UnclassifiedReason,
} from "#batiment/structure/index.ts";
export type { HookEntry } from "#foundation/extensions/index.ts";
export type { Filesystem } from "#foundation/filesystem/index.ts";
export type { Section } from "#foundation/options/index.ts";
export type {
  ReportData,
  Reporter,
  ReportingContext,
} from "#nexus/reports/index.ts";
export type {
  Extension,
  ExtensionSections,
  FileLocation,
  FileResource,
  LoadedConfig,
} from "#project/config/index.ts";
export type {
  GateChanges,
  GateCheck,
  GateResult,
  GateRun,
  GateStage,
  GateStepEntry,
} from "#project/gate/index.ts";
export type { Prompter, Step, StepContext } from "#project/steps/index.ts";
export type {
  SyncDone,
  SyncFlags,
  SyncRun,
  SyncTarget,
} from "#project/sync/index.ts";
export type {
  BarrelExport,
  BarrelExportsEntry,
  BarrelExportsResolver,
} from "#tools/typescript/index.ts";
export type { CommandContribution } from "#workflows/cli/index.ts";

// @barrel utils
export { defineExtension } from "#workflows/extensions/utils/defineExtension.ts";
// @end
