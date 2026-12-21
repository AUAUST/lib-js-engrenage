import { assemble } from "@auaust/toolkit/array";
import { defined, freeze, record } from "@auaust/toolkit/object";

import { helpCommandName, runPhases } from "#nexus/cli/constants";
import { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
import { createCommandLookup } from "#nexus/cli/factories/createCommandLookup.ts";
import { createPhaseTimer } from "#nexus/cli/factories/createPhaseTimer.ts";
import { checkOptionValues } from "#nexus/cli/operations/checkOptionValues.ts";
import { createRunOptions } from "#nexus/cli/operations/createRunOptions.ts";
import { describeOptionFlags } from "#nexus/cli/operations/describeOptionFlags.ts";
import { describeSpilledValues } from "#nexus/cli/operations/describeSpilledValues.ts";
import { findHelpTarget } from "#nexus/cli/operations/findHelpTarget.ts";
import { loadCommandLayers } from "#nexus/cli/operations/loadCommandLayers.ts";
import { parseCommandTokens } from "#nexus/cli/operations/parseCommandTokens.ts";
import { readCommandArguments } from "#nexus/cli/operations/readCommandArguments.ts";
import { readCommandMemory } from "#nexus/cli/operations/readCommandMemory.ts";
import { readRunOptions } from "#nexus/cli/operations/readRunOptions.ts";
import { rejectCommand } from "#nexus/cli/operations/rejectCommand.ts";
import { isCommandUsageError } from "#nexus/cli/utils/isCommandUsageError.ts";
import type { PhaseTimer } from "#nexus/cli/apis";
import type {
  CommandPath,
  CommandTokens,
  FailureDescriber,
  OptionDeclaration,
  ParsingCommandDeclaration,
  ProgramDeclaration,
  Resolution,
} from "#nexus/cli/types";
import type { Output } from "#nexus/scenarios";

type GivenValues = ReadonlyMap<OptionDeclaration, unknown>;

function readOptionValue(option: OptionDeclaration, given: GivenValues) {
  return given.has(option) ? given.get(option) : option.default;
}

function describeSkipped(
  given: GivenValues,
  path: readonly string[],
  subcommand: string,
): CommandUsageError[] {
  return [...given.keys()].map((option) => {
    return new CommandUsageError(
      `option '${describeOptionFlags(option)}' applies to '${path.join(" ")}', which does not run when '${subcommand}' is given: give it after '${subcommand}'`,
    );
  });
}

function recordValues(
  options: readonly OptionDeclaration[],
  given: GivenValues,
): Readonly<Record<string, unknown>> {
  return freeze(
    record(
      options.map((option) => {
        return [option.key, readOptionValue(option, given)];
      }),
    ),
  );
}

/** @confined */
function createParameters(
  declaration: ParsingCommandDeclaration,
  path: CommandPath,
  options: readonly OptionDeclaration[],
  given: GivenValues,
  argumentValues: readonly unknown[],
  errors: CommandUsageError[],
): readonly unknown[] {
  const values = assemble(
    argumentValues,
    declaration.options.length > 0 && [recordValues(options, given)],
  );

  if (declaration.parse === undefined) {
    return values;
  }

  try {
    return declaration.parse(...values, {
      path,
      options: recordValues(options, given),
    });
  } catch (error) {
    if (isCommandUsageError(error)) {
      errors.push(error);

      return values;
    }

    throw error;
  }
}

async function resolvePath(
  { root }: ProgramDeclaration,
  args: readonly string[],
  scenarios: readonly string[],
  timer: PhaseTimer,
): Promise<Resolution> {
  const runOptions = createRunOptions(scenarios);
  const runValues = new Map<OptionDeclaration, unknown>();
  const errors: CommandUsageError[] = [];
  const names: string[] = [];

  let scenario: string | undefined;
  let describe: FailureDescriber | undefined;
  let chainable = true;
  let plumbing = false;

  const memory = readCommandMemory();

  const lookup = createCommandLookup(memory, (load) => {
    return timer.timeAsync(runPhases.sources, load);
  });

  function finish(
    invocation:
      | Omit<Extract<Resolution, { kind: "invocation" }>, "kind" | "runOptions">
      | undefined,
    help?: Extract<Resolution, { kind: "failure" }>["help"],
  ): Resolution {
    timer.time(runPhases.validation, () => {
      checkOptionValues(runOptions, runValues, errors);
    });

    const values = readRunOptions(runOptions, runValues);

    if (invocation === undefined || errors.length > 0) {
      return {
        kind: "failure",
        path: freeze([...names]),
        errors: freeze(errors),
        ...defined({ help, scenario }),
        runOptions: values,
      };
    }

    return {
      kind: "invocation",
      ...invocation,
      ...defined({ scenario, describe }),
      runOptions: values,
    };
  }

  let declaration = root;
  let rest = args;

  for (;;) {
    const path = freeze([...names]);
    const programPath = [root.name, ...path];

    if (declaration.kind === "forwarding") {
      return finish({
        path,
        declaration,
        parameters: freeze([freeze([...rest])]),
        chainable: false,
      });
    }

    const current = declaration;

    scenario = current.scenario ?? scenario;

    describe = current.describe ?? describe;

    chainable &&= current.chainable;

    plumbing ||= current.plumbing;

    const layers = await timer.timeAsync(runPhases.layers, () => {
      return loadCommandLayers(current, path, memory.reader);
    });

    function parse(
      routing: boolean,
      values: Map<OptionDeclaration, unknown>,
      found: CommandUsageError[],
      tokens = rest,
    ): CommandTokens {
      return timer.time(runPhases.routing, () => {
        return parseCommandTokens(
          current,
          {
            options: layers.options,
            arguments: layers.arguments,
            choices: layers.choices,
            runOptions,
            runValues: values,
            routing,
            path: programPath,
          },
          tokens,
          found,
        );
      });
    }

    // @debt a group whose first positional names no subcommand parses its tokens twice, the first pass into scratch values, since routing awaits loaders while parsing stays synchronous
    const routingValues = new Map(runValues);
    const routingErrors: CommandUsageError[] = [];

    const routed = parse(
      current.subcommands.length > 0,
      routingValues,
      routingErrors,
    );

    const { candidate } = routed;

    const match = (
      candidate === undefined ||
      (names.length === 0 && candidate.name === helpCommandName)
    )
      ? undefined
      : await lookup.find(current, programPath, candidate.name);

    const route = match?.kind === "found" ? match.command : undefined;

    let level = routed;

    if (candidate === undefined || route !== undefined) {
      for (const [option, value] of routingValues) {
        runValues.set(option, value);
      }

      errors.push(...routingErrors);

      if (route !== undefined) {
        errors.push(...describeSkipped(routed.given, programPath, route.name));
      }
    } else {
      const unrouted = (
        declaration.action === undefined && candidate.name !== helpCommandName
      );

      level = parse(
        false,
        runValues,
        errors,
        unrouted ? rest.slice(0, rest.length - candidate.args.length) : rest,
      );
    }

    if (level.request === "help") {
      return {
        kind: "help",
        path,
        declaration,
        plumbing,
        runOptions: readRunOptions(runOptions, runValues),
      };
    }

    if (level.request === "version" && declaration.version !== undefined) {
      return {
        kind: "version",
        path,
        version: declaration.version,
        runOptions: readRunOptions(runOptions, runValues),
      };
    }

    if (
      names.length === 0 &&
      route === undefined &&
      !level.blocked &&
      declaration.subcommands.length > 0 &&
      level.positionals[0] === helpCommandName
    ) {
      const target = await findHelpTarget(
        lookup,
        current,
        level.positionals.slice(1),
        errors,
      );

      if (target === undefined || errors.length > 0) {
        return finish(undefined);
      }

      return {
        kind: "help",
        ...target,
        runOptions: readRunOptions(runOptions, runValues),
      };
    }

    if (layers.failure !== undefined) {
      throw layers.failure.error;
    }

    timer.time(runPhases.validation, () => {
      checkOptionValues(layers.options, level.given, errors);
    });

    if (route !== undefined && candidate !== undefined) {
      names.push(route.name);

      declaration = route;
      rest = candidate.args;

      continue;
    }

    if (declaration.action === undefined || match?.kind === "unresolved") {
      const [name] = level.positionals;

      if (level.blocked) {
        return finish(undefined);
      }

      if (name === undefined) {
        errors.push(new CommandUsageError("no command given"));

        return finish(undefined, {
          path,
          declaration,
          plumbing,
        });
      }

      errors.push(
        await rejectCommand(lookup, current, name, { path: programPath }),
      );

      return finish(undefined);
    }

    const parameters = timer.time(runPhases.validation, () => {
      const argumentValues = readCommandArguments(
        current,
        path,
        layers,
        level.positionals,
        errors,
      );

      return errors.length > 0
        ? undefined
        : createParameters(
            current,
            path,
            layers.options,
            level.given,
            argumentValues,
            errors,
          );
    });

    if (errors.length > 0) {
      errors.push(...describeSpilledValues(level.spilled));
    }

    if (parameters === undefined) {
      return finish(undefined);
    }

    return finish({
      path,
      declaration,
      parameters: freeze([...parameters]),
      chainable,
    });
  }
}

/**
 * Resolves `args`, the arguments after a program's name, to an invocation without
 * loading any action: routes them, loads each command's layers and validates every
 * option and argument, each binding to the command it follows, which must run.
 * Times each phase behind `scope`; usage errors suggest the closest known name.
 *
 * @throws {TypeError} When two sources of a group that load provide one name,
 * the later not shadowable.
 * @throws {Error} When a source provides a name after a loader fails, that
 * loader's error; when the mount a name matches fails to load.
 * @throws {unknown} What a failing layer of a command on the path throws, unless
 * the arguments request that command's help or version.
 */
export async function resolveInvocation(
  program: ProgramDeclaration,
  args: readonly string[],
  {
    output,
    scope,
  }: {
    /**
     * Its scenarios are the ones `--output` accepts.
     */
    output: Pick<Output, "scenarios">;
    scope?: string;
  },
): Promise<Resolution> {
  const timer = createPhaseTimer(scope);

  try {
    return await resolvePath(program, args, output.scenarios, timer);
  } finally {
    timer.measure();
  }
}
