import type {
  InstructionContribution,
  InstructionEntry,
} from "@auaust/metalbrain/instructions";

// @debt one type covers what extensions write and what readers receive, so a bare list accepts a definition the slot refuses and readers meet former entries already upgraded; nexus typing a slot's former forms apart would part them
/**
 * An entry of the `agents.instructions` slot: as metalbrain reads it, or in the
 * former form a bare list still states.
 */
export type InstructionSlotEntry = InstructionEntry | InstructionContribution;
