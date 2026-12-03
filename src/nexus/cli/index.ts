export { argument } from "#nexus/cli/operations/argument";
export { command } from "#nexus/cli/operations/command";
export { commandMount } from "#nexus/cli/operations/commandMount";
export { commandSource } from "#nexus/cli/operations/commandSource";
export { describeHelp } from "#nexus/cli/operations/describeHelp";
export { directorySource } from "#nexus/cli/operations/directorySource";
export { findRunContext } from "#nexus/cli/operations/findRunContext";
export { forwardingCommand } from "#nexus/cli/operations/forwardingCommand";
export { getRunContext } from "#nexus/cli/operations/getRunContext";
export { isDebugEnvironment } from "#nexus/cli/operations/isDebugEnvironment";
export { option } from "#nexus/cli/operations/option";
export { program } from "#nexus/cli/operations/program";
export { reportCommandError } from "#nexus/cli/operations/reportCommandError";
export { resolveInvocation } from "#nexus/cli/operations/resolveInvocation";
export { runProgram } from "#nexus/cli/operations/runProgram";

// @barrel apis
export type * from "#nexus/cli/apis/Run";
// @end

// @barrel errors
export { CommandUsageError } from "#nexus/cli/errors/CommandUsageError";
// @end

// @barrel utils
export { describeError } from "#nexus/cli/utils/describeError";
export { describeFailures } from "#nexus/cli/utils/describeFailures";
export { describeHelpPaths } from "#nexus/cli/utils/describeHelpPaths";
export { describeHelpUsage } from "#nexus/cli/utils/describeHelpUsage";
export { disagreeingRunOption } from "#nexus/cli/utils/disagreeingRunOption";
export { findSubcommand } from "#nexus/cli/utils/findSubcommand";
export { helpEntry } from "#nexus/cli/utils/helpEntry";
export { helpTree } from "#nexus/cli/utils/helpTree";
export { listHelpRules } from "#nexus/cli/utils/listHelpRules";
export { mergeCommandSources } from "#nexus/cli/utils/mergeCommandSources";
export { splitHelpFacts } from "#nexus/cli/utils/splitHelpFacts";
export { splitInvocations } from "#nexus/cli/utils/splitInvocations";
export { suggestName } from "#nexus/cli/utils/suggestName";
export { timingsEntry } from "#nexus/cli/utils/timingsEntry";
export { toDebugVariable } from "#nexus/cli/utils/toDebugVariable";
export { toOptionKey } from "#nexus/cli/utils/toOptionKey";
export { unavailableEntry } from "#nexus/cli/utils/unavailableEntry";
// @end

// @barrel types
export type * from "#nexus/cli/types/ArgumentDeclaration";
export type * from "#nexus/cli/types/CommandDeclaration";
export type * from "#nexus/cli/types/CommandEntry";
export type * from "#nexus/cli/types/CommandInvocation";
export type * from "#nexus/cli/types/CommandLoader";
export type * from "#nexus/cli/types/CommandMount";
export type * from "#nexus/cli/types/CommandPath";
export type * from "#nexus/cli/types/CommandSource";
export type * from "#nexus/cli/types/CommandTokens";
export type * from "#nexus/cli/types/DeclaredParameters";
export type * from "#nexus/cli/types/ForwardingCommandDeclaration";
export type * from "#nexus/cli/types/HelpArgument";
export type * from "#nexus/cli/types/HelpContract";
export type * from "#nexus/cli/types/HelpDescription";
export type * from "#nexus/cli/types/HelpFacts";
export type * from "#nexus/cli/types/HelpListing";
export type * from "#nexus/cli/types/HelpMount";
export type * from "#nexus/cli/types/HelpOption";
export type * from "#nexus/cli/types/HelpUnavailable";
export type * from "#nexus/cli/types/LayerLoader";
export type * from "#nexus/cli/types/OptionDeclaration";
export type * from "#nexus/cli/types/OptionKey";
export type * from "#nexus/cli/types/ParsingCommandDeclaration";
export type * from "#nexus/cli/types/ProgramDeclaration";
export type * from "#nexus/cli/types/ProvidedEntry";
export type * from "#nexus/cli/types/ProvidedSource";
export type * from "#nexus/cli/types/Resolution";
export type * from "#nexus/cli/types/RunContext";
export type * from "#nexus/cli/types/RunFailure";
export type * from "#nexus/cli/types/RunOptionValues";
export type * from "#nexus/cli/types/RunResolution";
export type * from "#nexus/cli/types/RunSettings";
export type * from "#nexus/cli/types/RunSlot";
export type * from "#nexus/cli/types/SubcommandMatch";
export type * from "#nexus/cli/types/UnavailableCommand";
export type * from "#nexus/cli/types/VerbosityFlag";
// @end

export { launch, type ProgramLaunch } from "#nexus/cli/launch/index";

export {
  completionEntry,
  createReporter,
  dataEntry,
  densePrinter,
  lineEntry,
  listEntry,
  readReportText,
  renderDenseEntry,
  stackEntry,
  styled,
  tableEntry,
  titleEntry,
  treeEntry,
} from "#nexus/reports/index";

export {
  detectPrinter,
  nexusDetectors,
  nexusScenarios,
} from "#nexus/scenarios/index";

export type {
  CompletionEntry,
  DataEntry,
  LineEntry,
  ListEntry,
  Printer,
  Report,
  ReportContent,
  ReportData,
  ReportEntry,
  Reporter,
  ReportKind,
  ReportSpan,
  ReportText,
  SpanStyle,
  StackEntry,
  StyledSpan,
  TableColumn,
  TableEntry,
  TableRow,
  TitleEntry,
  TreeEntry,
  TreeNode,
} from "#nexus/reports/index";

export type {
  PrinterLoader,
  ScenarioDetector,
  ScenarioPrinters,
} from "#nexus/scenarios/index";
