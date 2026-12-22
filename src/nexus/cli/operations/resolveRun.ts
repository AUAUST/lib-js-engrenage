import { join } from "@auaust/toolkit/array";
import { defined, freeze } from "@auaust/toolkit/object";

import { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
import { createRunOptions } from "#nexus/cli/operations/createRunOptions.ts";
import { describeOptionFlags } from "#nexus/cli/operations/describeOptionFlags.ts";
import { readRunOptions } from "#nexus/cli/operations/readRunOptions.ts";
import { resolveInvocation } from "#nexus/cli/operations/resolveInvocation.ts";
import { disagreeingRunOption } from "#nexus/cli/utils/disagreeingRunOption.ts";
import { splitInvocations } from "#nexus/cli/utils/splitInvocations.ts";
import type {
  CommandDeclaration,
  CommandPath,
  OptionDeclaration,
  ProgramDeclaration,
  Resolution,
  ResolutionSettings,
  RunOptionValues,
  RunResolution,
} from "#nexus/cli/types";

/**
 * Records in `given` the run options `values` sets, adding to `errors` each one
 * conflicting with an option or disagreeing with a value `given` already holds.
 *
 * @confined
 */
function agreeRunOptions(
  runOptions: readonly OptionDeclaration[],
  values: RunOptionValues,
  given: Map<OptionDeclaration, unknown>,
  errors: CommandUsageError[],
): void {
  const earlier = new Map(given);
  const entries: Readonly<Record<string, unknown>> = values;

  for (const option of runOptions) {
    const value = entries[option.key];

    if (value === undefined) {
      continue;
    }

    const conflicting = [...earlier.keys()].find((other) => {
      return option.conflicts.includes(other.name);
    });

    const previous = earlier.get(option);

    if (conflicting !== undefined) {
      errors.push(
        new CommandUsageError(
          `option '${describeOptionFlags(option)}' cannot be used with option '${describeOptionFlags(conflicting)}'`,
        ),
      );
    } else if (earlier.has(option) && previous !== value) {
      errors.push(
        disagreeingRunOption(describeOptionFlags(option), value, previous),
      );
    } else {
      given.set(option, value);
    }
  }
}

async function measureInvocation(
  program: ProgramDeclaration,
  args: readonly string[],
  settings: ResolutionSettings,
  position: number,
): Promise<Resolution> {
  const scope = `invocation ${position}`;
  const start = performance.now();

  try {
    return await resolveInvocation(program, args, { ...settings, scope });
  } finally {
    performance.measure(scope, { start, end: performance.now() });
  }
}

function readScenario(resolution: Resolution): string | undefined {
  return resolution.kind === "invocation" || resolution.kind === "failure"
    ? resolution.scenario
    : undefined;
}

function describePath(root: CommandDeclaration, path: CommandPath): string {
  return join([root.name, ...path], " ");
}

/**
 * Adds to `errors` the usage errors keeping `resolution`, one invocation of
 * several, from chaining.
 *
 * @confined
 */
function checkChainable(
  resolution: Resolution,
  root: CommandDeclaration,
  errors: CommandUsageError[],
): void {
  switch (resolution.kind) {
    case "failure": {
      errors.push(...resolution.errors);

      break;
    }

    case "takeOver": {
      errors.push(
        new CommandUsageError(`${resolution.extension.name} cannot be chained`),
      );

      break;
    }

    case "invocation": {
      if (!resolution.chainable) {
        errors.push(
          new CommandUsageError(
            `command '${describePath(root, resolution.path)}' cannot be chained`,
          ),
        );
      }
    }
  }
}

/**
 * Resolves `args`, the arguments after a program's name, without loading any
 * action: each invocation `--next` separates, before any `--`, resolves from the
 * program's root; their run options apply to the whole run and must agree.
 */
export async function resolveRun(
  program: ProgramDeclaration,
  args: readonly string[],
  settings: ResolutionSettings,
): Promise<RunResolution> {
  const split = splitInvocations(args);

  const resolutions = await Promise.all(
    split.map((invocation, index) => {
      return split.length === 1
        ? resolveInvocation(program, invocation, settings)
        : measureInvocation(program, invocation, settings, index + 1);
    }),
  );

  const [first] = resolutions;

  if (first === undefined) {
    throw new Error("A run split into no invocation");
  }

  if (resolutions.length === 1) {
    return first;
  }

  const runOptions = createRunOptions(settings.output.scenarios);
  const given = new Map<OptionDeclaration, unknown>();
  const errors: CommandUsageError[] = [];
  const invocations: Extract<Resolution, { kind: "invocation" }>[] = [];

  for (const [index, resolution] of resolutions.entries()) {
    const found: CommandUsageError[] = [];

    checkChainable(resolution, program.root, found);

    agreeRunOptions(runOptions, resolution.runOptions, given, found);

    if (resolution.kind === "invocation") {
      invocations.push(resolution);
    }

    errors.push(
      ...found.map(({ message }) => {
        return new CommandUsageError(`invocation ${index + 1}: ${message}`);
      }),
    );
  }

  const values = readRunOptions(runOptions, given);

  const scenario = readScenario(first);

  if (errors.length > 0) {
    return {
      kind: "failure",
      path: first.path,
      errors: freeze(errors),
      ...defined({ scenario }),
      request: freeze({
        path: first.path,
        commands: [program.root] as const,
        errors,
        unnamed: false,
      }),
      runOptions: values,
      values: first.values,
    };
  }

  return {
    kind: "chain",
    path: first.path,
    invocations: freeze(invocations),
    ...defined({ scenario }),
    runOptions: values,
  };
}
