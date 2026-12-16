import { defined, freeze } from "@auaust/toolkit/object";

import type { Loadable } from "#foundation/modules";
import type {
  ArgumentDeclaration,
  CommandEntry,
  CommandInvocation,
  CommandLoader,
  DeclaredParameters,
  FailureDescriber,
  LayerLoader,
  OptionDeclaration,
  ParsingCommandDeclaration,
} from "#nexus/cli/types";
import type { ScenarioPrinters } from "#nexus/scenarios";

type OptionEntry =
  | OptionDeclaration
  | LayerLoader<readonly OptionDeclaration[]>;

interface CommandInput<
  Arguments extends readonly ArgumentDeclaration[],
  Options extends readonly OptionEntry[],
> {
  readonly name: string;
  readonly aliases?: readonly string[];
  readonly description?: string;
  /**
   * When to consider the command, which help prints beside its purpose.
   */
  readonly consider?: string;
  /**
   * With `true`, the command and those below it serve other programs, like git's
   * plumbing: help lists them only on `--plumbing`.
   */
  readonly plumbing?: boolean;
  readonly version?: string;
  readonly arguments?: Arguments;
  /**
   * Options, or loaders of those known only at run time; every loader runs before
   * the command parses or shows its help.
   */
  readonly options?: Options;
  readonly help?: {
    /**
     * Text help prints after the command's contract.
     */
    readonly after?: string | LayerLoader<string>;
  };
  /**
   * Commands, mounts and loaders of commands known only once loaded, which
   * routing tries in order.
   */
  readonly subcommands?: readonly (CommandEntry | CommandLoader)[];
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
 * @pure
 */
// @debt a `parse` must name every parameter, the invocation included, since `NoInfer` around its whole parameter tuple keeps TypeScript from accepting a shorter list
export function command<
  const Arguments extends readonly ArgumentDeclaration[] = [],
  const Options extends readonly OptionEntry[] = [],
  ActionParameters extends unknown[] | [] = [],
>(
  input: CommandInput<Arguments, Options> & {
    /**
     * Loads the action, which receives what `parse` returns.
     */
    action(): Promise<Loadable<(...parameters: ActionParameters) => unknown>>;
    /**
     * Maps each argument's value, the options' keyed by name when any is declared,
     * and the invocation to the action's parameters.
     */
    parse(
      ...parameters: NoInfer<
        [...DeclaredParameters<Arguments, Options>, CommandInvocation]
      >
    ): NoInfer<ActionParameters>;
  },
): ParsingCommandDeclaration;
export function command<
  const Arguments extends readonly ArgumentDeclaration[] = [],
  const Options extends readonly OptionEntry[] = [],
>(
  input: CommandInput<Arguments, Options> & {
    /**
     * Loads the action, which receives each argument's value, then the options'
     * keyed by name when any is declared.
     */
    action?(): Promise<
      Loadable<
        (
          ...parameters: NoInfer<DeclaredParameters<Arguments, Options>>
        ) => unknown
      >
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
}: CommandInput<readonly ArgumentDeclaration[], readonly OptionEntry[]> & {
  action?(): Promise<unknown>;
  parse?(...parameters: unknown[]): readonly unknown[];
}): ParsingCommandDeclaration {
  if (action === undefined && subcommands.length === 0) {
    throw new TypeError(
      `The ${name} command declares neither an action nor subcommands`,
    );
  }

  return freeze({
    kind: "parsing",
    name,
    aliases: freeze([...aliases]),
    ...defined({ description, consider }),
    plumbing,
    ...defined({ version }),
    arguments: freeze([...declared]),
    options: freeze([...options]),
    help: freeze({ ...help }),
    subcommands: freeze([...subcommands]),
    ...defined({
      printers,
      scenario,
      describe,
    }),
    chainable,
    ...defined({ action, parse }),
  });
}
