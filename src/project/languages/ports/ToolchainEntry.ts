import type { EntryShape } from "@auaust/nexus/extensions";

import type { ToolchainNeed } from "#project/languages/ports/ToolchainNeed.ts";

/**
 * An engrenage command running a tool of a registered language's toolchain,
 * contributed to the `languages.toolchains` slot by the tool's domain; the
 * project map of each foreign namespace selecting the language names it.
 *
 * @experimental
 */
export interface ToolchainEntry extends EntryShape {
  /**
   * The tool the command runs.
   */
  readonly tool: string;
  /**
   * The language the tool serves, as its batiment language extension registers it.
   */
  readonly language: string;
  /**
   * The engrenage command running the tool, as typed after `engrenage`.
   */
  readonly command: string;
  /**
   * What the command serves in the language's projects.
   */
  readonly need: ToolchainNeed;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "languages.toolchains": ToolchainEntry;
    }
  }
}
