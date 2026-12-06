import { object, optional, record, string } from "valibot";

// @debt a schema of a committed state file, not of an option declaration; no role fits schemas of data files
export const migrationRecordSchema = record(
  string(),
  object({
    installed: string(),
    from: optional(string()),
  }),
);
