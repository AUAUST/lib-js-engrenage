import type { ArgumentDeclaration } from "#nexus/cli/types/ArgumentDeclaration.ts";
import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";
import type { CommandSource } from "#nexus/cli/types/CommandSource.ts";
import type { FailureDescriber } from "#nexus/cli/types/FailureDescriber.ts";
import type { Lazy } from "#nexus/cli/types/Lazy.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";
import type { Source } from "#nexus/cli/types/Source.ts";
import type { ScenarioPrinters } from "#nexus/scenarios";

/**
 * A command whose arguments and options nexus parses, or a group of subcommands.
 */
export interface ParsingCommandDeclaration {
  readonly kind: "parsing";
  readonly name: string;
  readonly aliases: readonly string[];
  readonly description?: Lazy<string, [path: CommandPath]>;
  /**
   * When to consider the command, which help prints beside its purpose.
   */
  readonly consider?: Lazy<string, [path: CommandPath]>;
  /**
   * Whether the command serves other programs, like git's plumbing, and so
   * do those below it.
   */
  readonly plumbing: boolean;
  readonly version?: string;
  readonly arguments: readonly Source<
    ArgumentDeclaration,
    [path: CommandPath]
  >[];
  readonly options: readonly Source<OptionDeclaration, [path: CommandPath]>[];
  readonly help: {
    readonly after?: Lazy<string, [path: CommandPath]>;
  };
  /**
   * The group's subcommands, and sources of them, in the order routing tries them.
   */
  readonly subcommands: readonly Source<CommandEntry | CommandSource>[];
  readonly printers?: ScenarioPrinters;
  /**
   * The output scenario a run invoking the command or one below prints for,
   * unless `--output` names one.
   */
  readonly scenario?: string;
  /**
   * Describes the failures of a run invoking the command or one below, unless a
   * command below declares its own.
   */
  readonly describe?: FailureDescriber;
  /**
   * Whether a run may chain the command through `--next`; `false` also covers
   * every command below the group.
   */
  readonly chainable: boolean;
  readonly action?: unknown;
  parse?(...parameters: unknown[]): readonly unknown[];
}
