import type { ExtensionDeclaration } from "#nexus/cli/types/ExtensionDeclaration.ts";
import type { Output } from "#nexus/scenarios";

/**
 * What a run resolves its arguments with besides its program.
 */
export interface ResolutionSettings {
  /**
   * Its scenarios are those extensions may offer, as `--output` does.
   */
  readonly output: Pick<Output, "scenarios">;
  readonly extensions?: readonly ExtensionDeclaration[] | undefined;
}
