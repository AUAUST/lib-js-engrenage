import { freeze } from "@auaust/toolkit/object";

/**
 * Most words of one item of a `statements` field: room for a fact or a lead and
 * its source, too few for an argument.
 */
export const statementWordCap = 25;

/**
 * The `facts` field of the kinds whose entries rest on facts a later agent relies
 * on without re-deriving them.
 */
export const facts = freeze({
  type: "statements",
  description: `a fact the entry rests on, true read out of any context, with its source, on one line of at most ${statementWordCap} words`,
} as const);

/**
 * The `leads` field of the kinds holding `facts`: observations a later agent
 * checks or weighs, never binding.
 */
export const leads = freeze({
  type: "statements",
  description: `an observation steering the entry, to check or weigh, naming where and when it was observed, never the user, on one line of at most ${statementWordCap} words`,
} as const);

/**
 * Extension of every group file and index in a kind's directory.
 */
export const recordFileExtension = ".yml";

/**
 * Basename of a kind's index, reserved so no group takes it.
 */
export const recordIndexName = "index";

/**
 * Entries and taps a grouped value needs to count as recurring.
 */
export const recurringEntryCount = 3;

/**
 * Least similarity, from 0 to 1, at which an entry counts as similar.
 */
export const similarityThreshold = 0.2;

/**
 * Most similar entries listed for one query.
 */
export const similarLimit = 3;
