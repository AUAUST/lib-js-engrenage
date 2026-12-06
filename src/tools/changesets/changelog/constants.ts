import { freeze } from "@auaust/toolkit/object";

/**
 * The verb opening each change line, Keep a Changelog's kinds, with the change
 * each states; fixed for every project, so one parser reads every changelog.
 */
export const changeVerbs = freeze({
  Add: "A new capability",
  Change: "A change to existing behavior, a rename, replacement or new requirement included",
  Deprecate: "A capability kept for now and set to be removed",
  Remove: "A capability removed",
  Fix: "A bug fixed",
  Secure: "A vulnerability fixed",
});

/**
 * The most a `Migrate:` note holds: its words, code spans and paths included,
 * and its numbered steps.
 */
export const migrationCaps = freeze({
  words: 50,
  steps: 5,
});
