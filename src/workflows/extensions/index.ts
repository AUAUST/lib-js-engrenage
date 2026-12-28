export { createNamespaceKindPreset } from "#batiment/scopes";
export {
  declareLocation,
  declareManagedList,
  declareSection,
} from "#foundation/options";
export { loadConfig, loadValidatedConfig } from "#project/config";
export { createEnvironmentPreset } from "#project/environments";
export {
  declare,
  declareList,
  declareObject,
  declareRecord,
} from "@auaust/nexus/options";
export type {
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report";
export type {
  ResolvedRoleContract,
  RoleLocation,
  RoleLocationMember,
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
  StrayFile,
  StructureKind,
  StructureMirror,
  StructureNode,
  StructureRelation,
  StructureReport,
  StructureRole,
  StructureSource,
  UnclassifiedReason,
} from "#batiment/structure";
export type { ReexportMode, ResolvedRoleExports } from "#batiment/typescript";
export type { Filesystem } from "#foundation/filesystem";
export type { Section } from "#foundation/options";
export type { CommandContribution } from "#project/commands";
export type {
  ConfigResolver,
  Extension,
  ExtensionSections,
  FileLocation,
  FileResource,
  LoadedConfig,
} from "#project/config";
export type { EnvironmentPreset } from "#project/environments";
export type {
  GateChanges,
  GateCheck,
  GateResult,
  GateRun,
  GateStage,
  GateStepEntry,
} from "#project/gate";
export type { DependencyFileEntry } from "#project/generators";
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
export type { RoleRules, StructureRules } from "#tools/eslint";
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
export type { HookEntry } from "@auaust/nexus/extensions";

// @barrel utils
export { defineExtension } from "#workflows/extensions/utils/defineExtension.ts";
// @end
