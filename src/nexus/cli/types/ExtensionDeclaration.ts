import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { CommandRemark } from "#nexus/cli/types/CommandRemark.ts";
import type { CommandSource } from "#nexus/cli/types/CommandSource.ts";
import type { ExtensionOptions } from "#nexus/cli/types/ExtensionOptions.ts";
import type { ExtensionSet } from "#nexus/cli/types/ExtensionSet.ts";
import type { ExtensionSplit } from "#nexus/cli/types/ExtensionSplit.ts";
import type { ExtensionTakeOver } from "#nexus/cli/types/ExtensionTakeOver.ts";
import type { ExtensionWrap } from "#nexus/cli/types/ExtensionWrap.ts";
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
  readonly options: readonly ExtensionOptions[];
  /**
   * The commands the program's root holds when it is a group.
   */
  readonly commands: readonly Source<CommandEntry | CommandSource>[];
  readonly split?: ExtensionSplit;
  readonly set?: ExtensionSet;
  readonly takeOver?: ExtensionTakeOver;
  readonly wrap?: ExtensionWrap;
  /**
   * What it states of a command to whatever describes commands.
   */
  remark?(command: CommandDeclaration): CommandRemark;
}
