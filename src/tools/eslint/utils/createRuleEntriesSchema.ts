import {
  picklist,
  record,
  string,
  tupleWithRest,
  union,
  unknown,
} from "valibot";

const severitySchema = picklist(["off", "warn", "error", 0, 1, 2]);

/**
 * The schema of ESLint rule entries by rule name, an invalid entry failing
 * with `message`.
 */
export function createRuleEntriesSchema(message: string) {
  return record(
    string(),
    union(
      [severitySchema, tupleWithRest([severitySchema], unknown())],
      message,
    ),
  );
}
