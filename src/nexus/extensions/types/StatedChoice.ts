import type { ExtensionChoice } from "#nexus/extensions/types/ExtensionChoice.ts";

export interface StatedChoice {
  /**
   * Where the project states the choice, named in errors.
   */
  readonly statement: string;
  readonly choice: ExtensionChoice;
}
