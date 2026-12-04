import { runGenerator } from "#project/generators/operations/runGenerator.ts";
import type { GateResult } from "#project/gate/index.ts";
import type { ResolvedGenerator } from "#project/generators/types/ResolvedGenerator.ts";
import type { Directory } from "#types/Directory.ts";

/**
 * Runs `generators` one after another, stopping at the first that fails and
 * naming the result after it.
 */
export async function runGenerators(
  root: Directory,
  generators: readonly ResolvedGenerator[],
): Promise<GateResult> {
  for (const generator of generators) {
    const result = await runGenerator(root, generator);

    if (!result.ok) {
      return result;
    }
  }

  return { ok: true, output: "" };
}
