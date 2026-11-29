import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration";

/**
 * What one command's tokens yield.
 */
export interface CommandTokens {
  readonly request?: "help" | "version";
  /**
   * The subcommand name the tokens may route to, with the tokens after it.
   */
  readonly candidate?: {
    readonly name: string;
    readonly args: readonly string[];
  };
  /**
   * The values given to the command's own options.
   */
  readonly given: ReadonlyMap<OptionDeclaration, unknown>;
  readonly positionals: readonly string[];
  /**
   * Whether an unknown option came before any command name, so the tokens route
   * nowhere, as that option's usage error explains.
   */
  readonly blocked: boolean;
}
