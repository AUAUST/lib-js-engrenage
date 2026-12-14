export { createEnvironmentPreset } from "#batiment/environments";
export { createNamespaceKindPreset } from "#batiment/scopes";
export {
  declare,
  declareList,
  declareLocation,
  declareManagedList,
  declareObject,
  declareRecord,
  declareSection,
} from "#foundation/options";
export { loadConfig, loadValidatedConfig } from "#project/config";
export type { EnvironmentPreset } from "#batiment/environments";
export type {
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report";
export type {
  ReexportMode,
  RoleLocation,
  RoleLocationMember,
  RoleRules,
} from "#batiment/roles";
export type {
  ResolvedRoleContract,
  ResolvedRoleExports,
} from "#batiment/roles";
export type {
  InwardPolicy,
  NamespaceKind,
  NamespaceKindPreset,
  NamespaceRelation,
  TestVariant,
} from "#batiment/scopes";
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
} from "#batiment/structure";
export type { Filesystem } from "#foundation/filesystem";
export type { Section } from "#foundation/options";
export type { HookEntry } from "#nexus/extensions";
export type { ReportData, Reporter, ReportingContext } from "#nexus/reports";
export type { CommandContribution } from "#project/commands";
export type {
  Extension,
  ExtensionSections,
  FileLocation,
  FileResource,
  LoadedConfig,
} from "#project/config";
export type {
  GateChanges,
  GateCheck,
  GateResult,
  GateRun,
  GateStage,
  GateStepEntry,
} from "#project/gate";
export type {
  CommentSyntaxEntry,
  ToolchainEntry,
  ToolchainNeed,
} from "#project/languages";
export type {
  ResolveCommand,
  ResolveScriptSet,
  ScriptCommand,
  ScriptSet,
  SetScript,
} from "#project/package";
export type { Prompter, Step, StepContext } from "#project/steps";
export type { SyncDone, SyncFlags, SyncRun, SyncTarget } from "#project/sync";
export type { IgnoredFilesResolver, PerFileIgnoreEntry } from "#tools/ruff";
export type {
  BarrelExport,
  BarrelExportsEntry,
  BarrelExportsResolver,
} from "#tools/typescript";
export type {
  IntegrationEntry,
  Setting,
  Settings,
  SettingsResolver,
} from "#tools/vscode";

// @barrel utils
export { defineExtension } from "#workflows/extensions/utils/defineExtension.ts";
// @end
