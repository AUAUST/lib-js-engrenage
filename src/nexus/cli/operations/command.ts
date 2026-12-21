import { isArray } from "@auaust/toolkit";
import { defined, freeze } from "@auaust/toolkit/object";

import { deferRejections } from "#nexus/cli/utils/deferRejections.ts";
import type {
  ArgumentDeclaration,
  CommandAction,
  CommandEntry,
  CommandInvocation,
  CommandPath,
  CommandSource,
  DeclaredParameters,
  FailureDescriber,
  Lazy,
  OptionDeclaration,
  ParsingCommandDeclaration,
  Source,
} from "#nexus/cli/types";
import type { ScenarioPrinters } from "#nexus/scenarios";

type PathParameters = [path: CommandPath];

type Text = Lazy<string, PathParameters>;

type ArgumentSource = Source<ArgumentDeclaration, PathParameters>;

type OptionSource = Source<OptionDeclaration, PathParameters>;

type SourceInput<T> = T | readonly T[];

type LoadedParameters<Action> = Awaited<
  Action extends (...parameters: never) => infer Returned ? Returned : Action
> extends infer Loaded
  ? Loaded extends (...parameters: infer Parameters) => unknown
    ? Parameters
    : Loaded extends { default(...parameters: infer Parameters): unknown }
      ? Parameters
      : never
  : never;

/**
 * The parameters of the action `Action` loads, or its own when it loads none.
 */
type ActionParameters<Action> = [LoadedParameters<Action>] extends [never]
  ? Action extends (...parameters: infer Parameters) => unknown
    ? Parameters
    : []
  : LoadedParameters<Action>;

function toSources<T>(input: SourceInput<T>): readonly T[];
function toSources(input: unknown): readonly unknown[] {
  return deferRejections(freeze(isArray(input) ? [...input] : [input]));
}

interface CommandInput<
  Arguments extends SourceInput<ArgumentSource>,
  Options extends SourceInput<OptionSource>,
> {
  readonly name: string;
  readonly aliases?: readonly string[];
  readonly description?: Text;
  /**
   * When to consider the command, which help prints beside its purpose.
   */
  readonly consider?: Text;
  /**
   * With `true`, the command and those below it serve other programs, like git's
   * plumbing: help lists them only on `--plumbing`.
   */
  readonly plumbing?: boolean;
  readonly version?: string;
  readonly arguments?: Arguments;
  /**
   * Options, those given lazily loading before the command parses or
   * shows its help.
   */
  readonly options?: Options;
  readonly help?: {
    /**
     * Text help prints after the command's contract.
     */
    readonly after?: Text;
  };
  /**
   * Commands, mounts and sources of them, which routing tries in order.
   */
  readonly subcommands?: SourceInput<Source<CommandEntry | CommandSource>>;
  readonly printers?: ScenarioPrinters;
  /**
   * The output scenario a run invoking the command or one below prints for, usage
   * failures included, unless `--output` names another.
   */
  readonly scenario?: string;
  /**
   * Describes each failure of a run invoking the command or one below, causes
   * included, unless one below declares its own; `--debug` adds the originals.
   */
  readonly describe?: FailureDescriber;
  /**
   * With `false`, a run never chains the command or one below through `--next`,
   * such as one reading stdin.
   */
  readonly chainable?: boolean;
}

/**
 * Declares a command, or a group of `subcommands` running its action when no
 * subcommand is named.
 *
 * @confined
 */
// @debt a `parse` must name every parameter, the invocation included, since `NoInfer` around its whole parameter tuple keeps TypeScript from accepting a shorter list
export function command<
  const Arguments extends SourceInput<ArgumentSource> = [],
  const Options extends SourceInput<OptionSource> = [],
  const Action extends CommandAction<never> = CommandAction<never>,
>(
  input: CommandInput<Arguments, Options> & {
    /**
     * The action or what loads it, receiving what `parse` returns.
     */
    readonly action: Action;
    /**
     * Maps each argument's value, the options' keyed by name when any is declared,
     * and the invocation to the action's parameters.
     */
    parse(
      ...parameters: NoInfer<
        [...DeclaredParameters<Arguments, Options>, CommandInvocation]
      >
    ): NoInfer<[...ActionParameters<Action>]>;
  },
): ParsingCommandDeclaration;
export function command<
  const Arguments extends SourceInput<ArgumentSource> = [],
  const Options extends SourceInput<OptionSource> = [],
>(
  input: CommandInput<Arguments, Options> & {
    /**
     * The action or what loads it, receiving each argument's value, then the
     * options' keyed by name when any is declared.
     */
    readonly action?: CommandAction<
      NoInfer<DeclaredParameters<Arguments, Options>>
    >;
  },
): ParsingCommandDeclaration;
export function command({
  name,
  aliases = [],
  description,
  consider,
  plumbing = false,
  version,
  arguments: declared = [],
  options = [],
  help = {},
  subcommands = [],
  printers,
  scenario,
  describe,
  chainable = true,
  action,
  parse,
}: CommandInput<SourceInput<ArgumentSource>, SourceInput<OptionSource>> & {
  readonly action?: unknown;
  parse?(...parameters: unknown[]): readonly unknown[];
}): ParsingCommandDeclaration {
  if (
    action === undefined &&
    isArray(subcommands) &&
    subcommands.length === 0
  ) {
    throw new TypeError(
      `The ${name} command declares neither an action nor subcommands`,
    );
  }

  return freeze({
    kind: "parsing",
    name,
    aliases: freeze([...aliases]),
    ...defined({
      description: deferRejections(description),
      consider: deferRejections(consider),
    }),
    plumbing,
    ...defined({ version }),
    arguments: toSources(declared),
    options: toSources(options),
    help: freeze(defined({ after: deferRejections(help.after) })),
    subcommands: toSources(subcommands),
    ...defined({
      printers,
      scenario,
      describe,
    }),
    chainable,
    ...defined({ action: deferRejections(action), parse }),
  });
}
