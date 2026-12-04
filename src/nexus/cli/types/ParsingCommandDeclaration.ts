import type { ArgumentDeclaration } from "#nexus/cli/types/ArgumentDeclaration.ts";
import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { CommandLoader } from "#nexus/cli/types/CommandLoader.ts";
import type { LayerLoader } from "#nexus/cli/types/LayerLoader.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";
import type { ScenarioPrinters } from "#nexus/scenarios/index.ts";

/**
 * A command whose arguments and options nexus parses, or a group of subcommands.
 */
export interface ParsingCommandDeclaration {
  readonly kind: "parsing";
  readonly name: string;
  readonly aliases: readonly string[];
  readonly description?: string;
  readonly version?: string;
  readonly arguments: readonly ArgumentDeclaration[];
  readonly options: readonly (
    OptionDeclaration | LayerLoader<readonly OptionDeclaration[]>
  )[];
  readonly help: {
    readonly after?: string | LayerLoader<string>;
  };
  /**
   * The group's subcommands, and loaders of those known only once loaded, in the
   * order routing tries them.
   */
  readonly subcommands: readonly (CommandEntry | CommandLoader)[];
  readonly printers?: ScenarioPrinters;
  /**
   * The output scenario a run invoking the command or one below prints for,
   * unless `--output` names one.
   */
  readonly scenario?: string;
  /**
   * Whether a run may chain the command through `--next`; `false` also covers
   * every command below the group.
   */
  readonly chainable: boolean;
  action?(): Promise<unknown>;
  parse?(...parameters: unknown[]): readonly unknown[];
}
