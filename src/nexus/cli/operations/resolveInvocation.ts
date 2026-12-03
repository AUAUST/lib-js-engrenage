import { freeze, keys, record } from "@auaust/toolkit/object";

import { helpCommandName, runPhases } from "#nexus/cli/constants";
import { CommandUsageError } from "#nexus/cli/errors/CommandUsageError";
import { createCommandLookup } from "#nexus/cli/operations/createCommandLookup";
import { createPhaseTimer } from "#nexus/cli/operations/createPhaseTimer";
import { createRunOptions } from "#nexus/cli/operations/createRunOptions";
import { describeOptionFlags } from "#nexus/cli/operations/describeOptionFlags";
import { describeSpilledValues } from "#nexus/cli/operations/describeSpilledValues";
import { findHelpTarget } from "#nexus/cli/operations/findHelpTarget";
import { loadCommandLayers } from "#nexus/cli/operations/loadCommandLayers";
import { parseCommandTokens } from "#nexus/cli/operations/parseCommandTokens";
import { readCommandArguments } from "#nexus/cli/operations/readCommandArguments";
import { readRunOptions } from "#nexus/cli/operations/readRunOptions";
import { rejectCommand } from "#nexus/cli/operations/rejectCommand";
import type { CommandPath } from "#nexus/cli/types/CommandPath";
import type { CommandTokens } from "#nexus/cli/types/CommandTokens";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration";
import type { ParsingCommandDeclaration } from "#nexus/cli/types/ParsingCommandDeclaration";
import type { ProgramDeclaration } from "#nexus/cli/types/ProgramDeclaration";
import type { Resolution } from "#nexus/cli/types/Resolution";

type GivenValues = ReadonlyMap<OptionDeclaration, unknown>;

type PhaseTimer = ReturnType<typeof createPhaseTimer>;

function readOptionValue(option: OptionDeclaration, given: GivenValues) {
  return given.has(option) ? given.get(option) : option.default;
}

/** @confined */
function checkRequired(
  options: readonly OptionDeclaration[],
  given: GivenValues,
  errors: CommandUsageError[],
): void {
  for (const option of options) {
    if (option.required && readOptionValue(option, given) === undefined) {
      errors.push(
        new CommandUsageError(
          `required option '${describeOptionFlags(option)}' not specified`,
        ),
      );
    }
  }
}

/** @confined */
function checkConflicts(
  options: readonly OptionDeclaration[],
  given: GivenValues,
  errors: CommandUsageError[],
): void {
  const reported: (readonly [OptionDeclaration, OptionDeclaration])[] = [];

  for (const option of options) {
    for (const other of options) {
      if (
        !(
          given.has(option) &&
          given.has(other) &&
          option.conflicts.includes(other.name)
        ) ||
        reported.some(([first, second]) => {
          return first === other && second === option;
        })
      ) {
        continue;
      }

      reported.push([option, other]);

      errors.push(
        new CommandUsageError(
          `option '${describeOptionFlags(option)}' cannot be used with option '${describeOptionFlags(other)}'`,
        ),
      );
    }
  }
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
  const values = [
    ...argumentValues,
    ...(declaration.options.length > 0
      ? [
          recordValues(
            options.filter((option) => declaration.options.includes(option)),
            given,
          ),
        ]
      : []),
  ];

  if (declaration.parse === undefined) {
    return values;
  }

  try {
    return declaration.parse(...values, {
      path,
      options: recordValues(options, given),
    });
  } catch (error) {
    if (error instanceof CommandUsageError) {
      errors.push(error);

      return values;
    }

    throw error;
  }
}

async function resolvePath(
  { root, scenarios }: ProgramDeclaration,
  args: readonly string[],
  timer: PhaseTimer,
): Promise<Resolution> {
  const runOptions = createRunOptions(keys(scenarios));
  const runValues = new Map<OptionDeclaration, unknown>();
  const errors: CommandUsageError[] = [];
  const names: string[] = [];

  let scenario: string | undefined;
  let chainable = true;

  const lookup = createCommandLookup((load) => {
    return timer.timeAsync(runPhases.sources, load);
  });

  function finish(
    invocation:
      | Omit<Extract<Resolution, { kind: "invocation" }>, "kind" | "runOptions">
      | undefined,
    help?: Extract<Resolution, { kind: "failure" }>["help"],
  ): Resolution {
    timer.time(runPhases.validation, () => {
      checkConflicts(runOptions, runValues, errors);
    });

    const values = readRunOptions(runOptions, runValues);

    if (invocation === undefined || errors.length > 0) {
      return {
        kind: "failure",
        path: freeze([...names]),
        errors: freeze(errors),
        ...(help !== undefined && { help }),
        ...(scenario !== undefined && { scenario }),
        runOptions: values,
      };
    }

    return {
      kind: "invocation",
      ...invocation,
      ...(scenario !== undefined && { scenario }),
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

    chainable &&= current.chainable;

    const layers = await timer.timeAsync(runPhases.layers, () => {
      return loadCommandLayers(current, path);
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

    timer.time(runPhases.validation, () => {
      checkRequired(layers.options, level.given, errors);
      checkConflicts(layers.options, level.given, errors);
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

        return finish(undefined, { path, declaration });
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
        layers.choices,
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
 */
export async function resolveInvocation(
  program: ProgramDeclaration,
  args: readonly string[],
  { scope }: { scope?: string } = {},
): Promise<Resolution> {
  const timer = createPhaseTimer(scope);

  try {
    return await resolvePath(program, args, timer);
  } finally {
    timer.measure();
  }
}
