import type { AgentEntry } from "#metalbrain/instructions/ports/AgentEntry.ts";
import type { RuleEntry } from "#metalbrain/instructions/ports/RuleEntry.ts";
import type { SectionEntry } from "#metalbrain/instructions/ports/SectionEntry.ts";
import type { SkillEntry } from "#metalbrain/instructions/ports/SkillEntry.ts";

/**
 * An entry of the instruction registry, which built-ins pre-register and
 * extensions extend.
 */
export type InstructionEntry =
  | SectionEntry
  | RuleEntry
  | SkillEntry
  | AgentEntry;
