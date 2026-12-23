import type { Lazy } from "#foundation/modules";
import type { DirectoryDescription } from "#metalbrain/instructions/ports/DirectoryDescription.ts";
import type { GeneratedRule } from "#metalbrain/instructions/ports/GeneratedRule.ts";
import type { EntryShape } from "#nexus/extensions";
import type { Directory } from "#types";

/**
 * Lists the rules and directory descriptions to write, given the host's input
 * and the rules directory; loaded only when an agent is preferred.
 */
export interface AgentRuleGenerator<Host>
  extends
    EntryShape,
    Lazy<
      (
        host: Host,
        directory: Directory,
      ) => Promise<readonly (DirectoryDescription | GeneratedRule)[]>
    > {
  /**
   * Rule files the generator owns in the rules directory: `<name>.md` and those
   * at any depth below `<name>/`. Sync removes those it no longer returns and
   * fails on a rule outside them.
   */
  readonly name: string;
}
