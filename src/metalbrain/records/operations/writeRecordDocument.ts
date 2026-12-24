import { findRecordEntryViolations } from "#metalbrain/records/operations/findRecordEntryViolations.ts";
import { findUncitableRecordTexts } from "#metalbrain/records/operations/findUncitableRecordTexts.ts";
import { formatRecordDocument } from "#metalbrain/records/utils/formatRecordDocument.ts";
import { formatSchemaIssues } from "#metalbrain/records/utils/formatSchemaIssues.ts";
import { formatUncitableCitations } from "#metalbrain/records/utils/formatUncitableCitations.ts";
import { parseRecordGroup } from "#metalbrain/records/utils/parseRecordGroup.ts";
import { throwViolations } from "#metalbrain/records/utils/throwViolations.ts";
import type { Filesystem } from "#metalbrain/files";
import type {
  RecordDocument,
  RecordKind,
  RecordWriteOptions,
} from "#metalbrain/records/types";

/**
 * Stages `record`'s group file once the group and its entry `id`, which an edit
 * just wrote, pass the kind's schema, leaving the index as it is.
 *
 * @throws {Error} When the group or that entry would break the kind's schema, or
 * the entry or the tap note `note` this edit adds cites what `citations` finds
 * uncitable, staging nothing.
 */
export async function writeRecordDocument(
  filesystem: Filesystem,
  kind: RecordKind,
  { file, document }: RecordDocument,
  {
    id,
    note = "",
    ...options
  }: { id: string; note?: string | undefined } & RecordWriteOptions,
): Promise<void> {
  const content = formatRecordDocument(document);

  const parsed = parseRecordGroup(kind, content);

  if (parsed.kind === "invalid") {
    throw new Error(`${file}: invalid YAML: ${String(parsed.error)}`);
  }

  const written = parsed.entries.find(({ loose }) => loose.id === id);

  if (written === undefined) {
    throw new Error(`${file}: the entry ${id} did not read back`);
  }

  const subject = `${file}: entry ${id}`;

  const { citations } = options;

  const uncitable = written.valid
    ? await findUncitableRecordTexts(
        filesystem,
        kind,
        citations,
        subject,
        written.entry,
      )
    : [];

  const noted = await citations.findUncitableCitations(note);

  if (noted.length > 0) {
    uncitable.push(
      formatUncitableCitations(
        `${subject}: tap note`,
        noted,
        citations.lastingOption,
      ),
    );
  }

  throwViolations(
    `The entry would break the rules of the ${kind.name} records, so nothing was written:`,
    [
      ...formatSchemaIssues(file, parsed.issues),
      ...(await findRecordEntryViolations(
        filesystem,
        kind,
        subject,
        written,
        options,
      )),
      ...uncitable,
    ],
  );

  await filesystem.write(file, content);
}
