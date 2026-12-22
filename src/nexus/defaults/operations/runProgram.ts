import {
  runProgram as runCoreProgram,
  type ExtensionDeclaration,
  type ProgramDeclaration,
  type RunSettings,
} from "#nexus/cli";
import type { Output } from "#nexus/scenarios";

async function loadOutput(): Promise<Output> {
  const { scenarioOutput } = await import("#nexus/scenarios");

  return scenarioOutput();
}

async function loadExtensions(): Promise<readonly ExtensionDeclaration[]> {
  const { defaultExtensions } = await import("#nexus/program-extensions");

  return defaultExtensions;
}

/**
 * Runs `program` as nexus's core does, printing through `output` and with
 * `extensions`, or nexus's scenarios and default extensions, each loaded
 * only when absent.
 */
export async function runProgram(
  program: ProgramDeclaration,
  {
    output,
    extensions,
    ...settings
  }: RunSettings & {
    /**
     * Where the run prints, nexus's scenarios by default.
     */
    readonly output?: Output | undefined;
  } = {},
): Promise<void> {
  const [defaultOutput, defaultExtensions] = await Promise.all([
    output === undefined ? loadOutput() : output,
    extensions === undefined ? loadExtensions() : extensions,
  ]);

  await runCoreProgram(program, {
    ...settings,
    output: defaultOutput,
    extensions: defaultExtensions,
  });
}
