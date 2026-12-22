import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { CommandSource } from "#nexus/cli/types/CommandSource.ts";
import type { ExtensionTakeOver } from "#nexus/cli/types/ExtensionTakeOver.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";
import type { Source } from "#nexus/cli/types/Source.ts";

/**
 * What a run adds to the commands it runs.
 */
export interface ExtensionDeclaration {
  readonly kind: "extension";
  readonly name: string;
  /**
   * The options every command but a forwarding one accepts.
   */
  readonly options: readonly Source<OptionDeclaration>[];
  /**
   * The commands the program's root holds when it is a group.
   */
  readonly commands: readonly Source<CommandEntry | CommandSource>[];
  readonly takeOver?: ExtensionTakeOver;
}
