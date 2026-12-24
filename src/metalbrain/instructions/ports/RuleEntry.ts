import type { MetalbrainFacts } from "#metalbrain/facts";
import type { InstructionMetadata } from "#metalbrain/instructions/ports/InstructionMetadata.ts";
import type { ReadNeed } from "#metalbrain/instructions/types";

/**
 * A rule file of the instruction registry.
 */
export interface RuleEntry extends InstructionMetadata {
  /**
   * Marks the entry as a rule, whose body sync installs under the rules directory.
   */
  readonly kind: "rule";
  /**
   * The globs the rule file applies to, written to its frontmatter; it applies
   * to every file without them. A function takes them from the facts, returning
   * none where they state none.
   */
  readonly paths?:
    | readonly string[]
    | ((facts: MetalbrainFacts) => readonly string[] | undefined);
  /**
   * Each entry whose readers read the rule, by its path under a metalbrain
   * directory without `.md`, such as `skills/implement`, with when they read
   * it: it counts as in that entry's `readings`, which prevail where they
   * value the rule too.
   */
  readonly readers?: Readonly<Record<string, ReadNeed>>;
}
