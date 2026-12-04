export { argument } from "#nexus/cli/operations/argument.ts";
export { command } from "#nexus/cli/operations/command.ts";
export { commandMount } from "#nexus/cli/operations/commandMount.ts";
export { commandSource } from "#nexus/cli/operations/commandSource.ts";
export { describeHelp } from "#nexus/cli/operations/describeHelp.ts";
export { directorySource } from "#nexus/cli/operations/directorySource.ts";
export { findRunContext } from "#nexus/cli/operations/findRunContext.ts";
export { forwardingCommand } from "#nexus/cli/operations/forwardingCommand.ts";
export { getRunContext } from "#nexus/cli/operations/getRunContext.ts";
export { isDebugEnvironment } from "#nexus/cli/operations/isDebugEnvironment.ts";
export { option } from "#nexus/cli/operations/option.ts";
export { program } from "#nexus/cli/operations/program.ts";
export { reportCommandError } from "#nexus/cli/operations/reportCommandError.ts";
export { resolveInvocation } from "#nexus/cli/operations/resolveInvocation.ts";
export { runProgram } from "#nexus/cli/operations/runProgram.ts";

// @barrel apis
export type * from "#nexus/cli/apis/Run.ts";
// @end

// @barrel errors
export { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
// @end

// @barrel utils
export { describeError } from "#nexus/cli/utils/describeError.ts";
export { describeFailures } from "#nexus/cli/utils/describeFailures.ts";
export { describeHelpPaths } from "#nexus/cli/utils/describeHelpPaths.ts";
export { describeHelpUsage } from "#nexus/cli/utils/describeHelpUsage.ts";
export { disagreeingRunOption } from "#nexus/cli/utils/disagreeingRunOption.ts";
export { findSubcommand } from "#nexus/cli/utils/findSubcommand.ts";
export { helpEntry } from "#nexus/cli/utils/helpEntry.ts";
export { helpTree } from "#nexus/cli/utils/helpTree.ts";
export { listHelpRules } from "#nexus/cli/utils/listHelpRules.ts";
export { mergeCommandSources } from "#nexus/cli/utils/mergeCommandSources.ts";
export { splitHelpFacts } from "#nexus/cli/utils/splitHelpFacts.ts";
export { splitInvocations } from "#nexus/cli/utils/splitInvocations.ts";
export { suggestName } from "#nexus/cli/utils/suggestName.ts";
export { timingsEntry } from "#nexus/cli/utils/timingsEntry.ts";
export { toDebugVariable } from "#nexus/cli/utils/toDebugVariable.ts";
export { toOptionKey } from "#nexus/cli/utils/toOptionKey.ts";
export { unavailableEntry } from "#nexus/cli/utils/unavailableEntry.ts";
// @end

// @barrel types
export type * from "#nexus/cli/types/ArgumentDeclaration.ts";
export type * from "#nexus/cli/types/CommandDeclaration.ts";
export type * from "#nexus/cli/types/CommandEntry.ts";
export type * from "#nexus/cli/types/CommandInvocation.ts";
export type * from "#nexus/cli/types/CommandLoader.ts";
export type * from "#nexus/cli/types/CommandMount.ts";
export type * from "#nexus/cli/types/CommandPath.ts";
export type * from "#nexus/cli/types/CommandSource.ts";
export type * from "#nexus/cli/types/CommandTokens.ts";
export type * from "#nexus/cli/types/DeclaredParameters.ts";
export type * from "#nexus/cli/types/ForwardingCommandDeclaration.ts";
export type * from "#nexus/cli/types/HelpArgument.ts";
export type * from "#nexus/cli/types/HelpContract.ts";
export type * from "#nexus/cli/types/HelpDescription.ts";
export type * from "#nexus/cli/types/HelpFacts.ts";
export type * from "#nexus/cli/types/HelpListing.ts";
export type * from "#nexus/cli/types/HelpMount.ts";
export type * from "#nexus/cli/types/HelpOption.ts";
export type * from "#nexus/cli/types/HelpUnavailable.ts";
export type * from "#nexus/cli/types/LayerLoader.ts";
export type * from "#nexus/cli/types/OptionDeclaration.ts";
export type * from "#nexus/cli/types/OptionKey.ts";
export type * from "#nexus/cli/types/ParsingCommandDeclaration.ts";
export type * from "#nexus/cli/types/ProgramDeclaration.ts";
export type * from "#nexus/cli/types/ProvidedEntry.ts";
export type * from "#nexus/cli/types/ProvidedSource.ts";
export type * from "#nexus/cli/types/Resolution.ts";
export type * from "#nexus/cli/types/RunContext.ts";
export type * from "#nexus/cli/types/RunFailure.ts";
export type * from "#nexus/cli/types/RunOptionValues.ts";
export type * from "#nexus/cli/types/RunResolution.ts";
export type * from "#nexus/cli/types/RunSettings.ts";
export type * from "#nexus/cli/types/RunSlot.ts";
export type * from "#nexus/cli/types/SubcommandMatch.ts";
export type * from "#nexus/cli/types/UnavailableCommand.ts";
export type * from "#nexus/cli/types/VerbosityFlag.ts";
// @end

export { launch, type ProgramLaunch } from "#nexus/cli/launch/index.ts";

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
} from "#nexus/reports/index.ts";

export {
  detectPrinter,
  nexusDetectors,
  nexusScenarios,
} from "#nexus/scenarios/index.ts";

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
} from "#nexus/reports/index.ts";

export type {
  PrinterLoader,
  ScenarioDetector,
  ScenarioPrinters,
} from "#nexus/scenarios/index.ts";
