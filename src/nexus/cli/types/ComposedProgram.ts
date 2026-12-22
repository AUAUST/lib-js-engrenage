import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { ExtensionDeclaration } from "#nexus/cli/types/ExtensionDeclaration.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";

/**
 * A program with what the extensions of its run add.
 */
export interface ComposedProgram {
  /**
   * The program's root, a reserved source per extension adding commands
   * after its own.
   */
  readonly root: CommandDeclaration;
  /**
   * The extension declaring each option it adds to every command.
   */
  readonly options: ReadonlyMap<OptionDeclaration, ExtensionDeclaration>;
  /**
   * The options triggering a take over.
   */
  readonly triggers: ReadonlySet<OptionDeclaration>;
}
