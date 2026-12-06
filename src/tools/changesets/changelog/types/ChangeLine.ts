import type { MigrationNote } from "#tools/changesets/changelog/types/MigrationNote.ts";

/**
 * One user-facing change: its verb without the breaking mark, the rest of
 * its line, the short hash of the commit adding its changeset once released,
 * and its migration note.
 */
export interface ChangeLine {
  readonly verb: string;
  readonly breaking: boolean;
  readonly description: string;
  readonly hash?: string;
  readonly migration?: MigrationNote;
}
