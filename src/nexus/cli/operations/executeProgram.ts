import { runPhases } from "#nexus/cli/constants";
import { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
import { createPhaseTimer } from "#nexus/cli/factories/createPhaseTimer.ts";
import { describeHelp } from "#nexus/cli/operations/describeHelp.ts";
import { getRunContext } from "#nexus/cli/operations/getRunContext.ts";
import { loadCommandFunction } from "#nexus/cli/operations/loadCommandFunction.ts";
import { describeFailures } from "#nexus/cli/utils/describeFailures.ts";
import { helpEntry } from "#nexus/cli/utils/helpEntry.ts";
import { unavailableEntry } from "#nexus/cli/utils/unavailableEntry.ts";
import type { PhaseTimer } from "#nexus/cli/apis";
import type {
  CommandDeclaration,
  ProgramDeclaration,
  Resolution,
} from "#nexus/cli/types";

function joinErrors(errors: readonly CommandUsageError[]): CommandUsageError {
  const [first, ...others] = errors;

  if (first === undefined) {
    throw new Error("A failed resolution holds no usage error");
  }

  return others.length === 0
    ? first
    : new CommandUsageError(
        errors
          .map(({ message }) => {
            return message;
          })
          .join("\n"),
      );
}

async function loadAction(
  declaration: CommandDeclaration,
): Promise<(...parameters: unknown[]) => unknown> {
  const { action } = declaration;

  if (action === undefined) {
    throw new Error(
      `The ${declaration.name} command resolved without an action`,
    );
  }

  const run = await loadCommandFunction(action, declaration.name, "action");

  getRunContext().signal.throwIfAborted();

  return run;
}

async function execute(
  program: ProgramDeclaration,
  resolution: Resolution,
  timer: PhaseTimer,
): Promise<void> {
  const { reporter } = getRunContext();

  switch (resolution.kind) {
    case "failure": {
      if (resolution.help !== undefined) {
        const { contract } = await describeHelp(program, resolution.help, {
          listPlumbing: resolution.runOptions.plumbing === true,
        });

        reporter.error(helpEntry(contract));
      }

      throw joinErrors(resolution.errors);
    }

    case "help": {
      return timer.timeAsync(runPhases.execution, async () => {
        const {
          contract,
          unavailable,
          failures,
        } = await describeHelp(program, resolution, {
          listPlumbing: resolution.runOptions.plumbing === true,
        });

        reporter.log(helpEntry(contract));

        if (unavailable.length > 0) {
          reporter.info(unavailableEntry(unavailable));
        }

        for (const description of describeFailures(failures)) {
          reporter.warn(description);
        }
      });
    }

    case "version": {
      return void reporter.log(resolution.version);
    }

    case "invocation": {
      const run = await timer.timeAsync(runPhases.action, () => {
        return loadAction(resolution.declaration);
      });

      return timer.timeAsync(runPhases.execution, async () => {
        await run(...resolution.parameters);
      });
    }
  }
}

/**
 * Prints the help or version `resolution` requests, or loads and runs its
 * command's action, within the caller's run context, never exiting the process.
 *
 * @throws {CommandUsageError} Every usage error the resolution holds, joined in
 * one when several, after the help of a group it names no command of.
 * @throws {unknown} What the action throws.
 */
export async function executeProgram(
  program: ProgramDeclaration,
  resolution: Resolution,
  {
    scope,
  }: {
    /**
     * Prefixes the names of the action loading and execution measures.
     */
    scope?: string;
  } = {},
): Promise<void> {
  const timer = createPhaseTimer(scope);

  try {
    await execute(program, resolution, timer);
  } finally {
    timer.measure();
  }
}
