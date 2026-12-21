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
export { listPrograms } from "#nexus/cli/operations/listPrograms.ts";
export { option } from "#nexus/cli/operations/option.ts";
export { program } from "#nexus/cli/operations/program.ts";
export { reportCommandError } from "#nexus/cli/operations/reportCommandError.ts";
export { resolveInvocation } from "#nexus/cli/operations/resolveInvocation.ts";
export { runProgram } from "#nexus/cli/operations/runProgram.ts";

// @barrel apis
export type * from "#nexus/cli/apis";
// @end

// @barrel errors
export { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
// @end

// @barrel utils
export { createRun } from "#nexus/cli/utils/createRun.ts";
export { deferRejections } from "#nexus/cli/utils/deferRejections.ts";
export { describeError } from "#nexus/cli/utils/describeError.ts";
export { describeFailures } from "#nexus/cli/utils/describeFailures.ts";
export { describeHelpPaths } from "#nexus/cli/utils/describeHelpPaths.ts";
export { describeHelpUsage } from "#nexus/cli/utils/describeHelpUsage.ts";
export { disagreeingRunOption } from "#nexus/cli/utils/disagreeingRunOption.ts";
export { findSubcommand } from "#nexus/cli/utils/findSubcommand.ts";
export { helpEntry } from "#nexus/cli/utils/helpEntry.ts";
export { helpTree } from "#nexus/cli/utils/helpTree.ts";
export { isCommand } from "#nexus/cli/utils/isCommand.ts";
export { isCommandUsageError } from "#nexus/cli/utils/isCommandUsageError.ts";
export { isEntry } from "#nexus/cli/utils/isEntry.ts";
export { listHelpRules } from "#nexus/cli/utils/listHelpRules.ts";
export { listNames } from "#nexus/cli/utils/listNames.ts";
export { mergeCommandSources } from "#nexus/cli/utils/mergeCommandSources.ts";
export { recordHelpFailure } from "#nexus/cli/utils/recordHelpFailure.ts";
export { splitHelpFacts } from "#nexus/cli/utils/splitHelpFacts.ts";
export { splitInvocations } from "#nexus/cli/utils/splitInvocations.ts";
export { splitSettled } from "#nexus/cli/utils/splitSettled.ts";
export { suggestName } from "#nexus/cli/utils/suggestName.ts";
export { timingsEntry } from "#nexus/cli/utils/timingsEntry.ts";
export { toDebugVariable } from "#nexus/cli/utils/toDebugVariable.ts";
export { toOptionKey } from "#nexus/cli/utils/toOptionKey.ts";
export { unavailableEntry } from "#nexus/cli/utils/unavailableEntry.ts";
// @end

// @barrel types
export type * from "#nexus/cli/types";
// @end

export { launch, type ProgramLaunch } from "#nexus/cli/launch";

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
} from "#nexus/reports";

export {
  detectPrinter,
  nexusDetectors,
  nexusScenarios,
} from "#nexus/scenarios";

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
} from "#nexus/reports";

export type {
  PrinterLoader,
  ScenarioDetector,
  ScenarioPrinters,
} from "#nexus/scenarios";

// @barrel factories
export { createCommandLookup } from "#nexus/cli/factories/createCommandLookup.ts";
export { createCommandMemory } from "#nexus/cli/factories/createCommandMemory.ts";
export { createPhaseTimer } from "#nexus/cli/factories/createPhaseTimer.ts";
export { createSourceReader } from "#nexus/cli/factories/createSourceReader.ts";
export { createStepReader } from "#nexus/cli/factories/createStepReader.ts";
// @end
