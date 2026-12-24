import { boolean, record, string, union } from "valibot";

const slotChoiceSchema = union([boolean(), record(string(), boolean())]);

/**
 * What a config takes of each library, by name, slot and entry name.
 */
export const libraryChoicesSchema = record(
  string(),
  union([boolean(), record(string(), slotChoiceSchema)]),
);
