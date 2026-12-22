import type { CommandPath } from "#nexus/cli";
import type { HelpFacts } from "#nexus/program-extensions/help/types/HelpFacts.ts";
import type { HelpMount } from "#nexus/program-extensions/help/types/HelpMount.ts";

/**
 * A command listed once for every path mounting it, or sibling groups mounting
 * the same commands as one, its facts shared by every path.
 */
export interface HelpListing extends HelpFacts {
  readonly paths: readonly CommandPath[];
  readonly kind: "group" | "command" | "forwarding";
  /**
   * What follows the path in a call, such as `<id> [options]`.
   */
  readonly usage: string;
  /**
   * Whether a run may chain the command through `--next`: not when forwarding or
   * below a command declaring itself unchainable.
   */
  readonly chainable: boolean;
  /**
   * Whether the command is plumbing, declared so or below a plumbing command.
   */
  readonly plumbing: boolean;
  /**
   * What only some of its paths have.
   */
  readonly mounts: readonly HelpMount[];
}
