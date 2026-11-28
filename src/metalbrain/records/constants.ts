import type { File } from "#types/File";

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
 * Committed map from former entry IDs to the IDs their entries took.
 */
export const renamedRecordIdsFile = ".ai/renamed-ids.yml" satisfies File;

/**
 * Least similarity, from 0 to 1, at which an entry counts as similar.
 */
export const similarityThreshold = 0.2;

/**
 * Most similar entries listed for one query.
 */
export const similarLimit = 3;
