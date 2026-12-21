import {
  runProgram as runCoreProgram,
  type ProgramDeclaration,
  type RunSettings,
} from "#nexus/cli";
import type { Output } from "#nexus/scenarios";

/**
 * Runs `program` as nexus's core does, printing through `output`, or for nexus's
 * scenarios without one, which load only then.
 */
export async function runProgram(
  program: ProgramDeclaration,
  {
    output,
    ...settings
  }: RunSettings & {
    /**
     * Where the run prints, nexus's scenarios by default.
     */
    readonly output?: Output | undefined;
  } = {},
): Promise<void> {
  if (output !== undefined) {
    return runCoreProgram(program, { ...settings, output });
  }

  const { scenarioOutput } = await import("#nexus/scenarios");

  await runCoreProgram(program, { ...settings, output: scenarioOutput() });
}
