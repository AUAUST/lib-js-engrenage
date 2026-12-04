import { resolveWithin } from "#foundation/filesystem";
import { runGateProcess, type GateResult } from "#project/gate";
import type { ResolvedGenerator } from "#project/generators/types";
import type { Directory } from "#types";

/**
 * Runs the generator's command in its scope's directory, naming the
 * result after it.
 */
export async function runGenerator(
  root: Directory,
  { name, command, dir }: ResolvedGenerator,
): Promise<GateResult> {
  const result = await runGateProcess(resolveWithin(root, dir), "sh", [
    "-c",
    command,
  ]);

  return { ...result, name };
}
