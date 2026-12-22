import { composeProgram } from "#nexus/cli/operations/composeProgram.ts";
import { readCommandMemory } from "#nexus/cli/operations/readCommandMemory.ts";
import { resolveInvocation } from "#nexus/cli/operations/resolveInvocation.ts";
import type {
  ProgramDeclaration,
  ResolutionSettings,
  RunResolution,
} from "#nexus/cli/types";

/**
 * Resolves `args`, the arguments after a program's name, without loading any
 * action, as one invocation or, once they hold the separator of an extension
 * splitting runs, as the chain it splits them into.
 */
export async function resolveRun(
  program: ProgramDeclaration,
  args: readonly string[],
  settings: ResolutionSettings,
): Promise<RunResolution> {
  const {
    separators,
  } = await composeProgram(program, settings, readCommandMemory());

  for (const [{ name }, split] of separators) {
    if (args.includes(`--${name}`)) {
      const {
        resolveChain,
      } = await import("#nexus/cli/operations/resolveChain.ts");

      return resolveChain(program, args, split, settings);
    }
  }

  return resolveInvocation(program, args, settings);
}
