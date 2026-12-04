import { findRecordEntryViolations } from "#metalbrain/records/operations/findRecordEntryViolations.ts";
import { formatRecordDocument } from "#metalbrain/records/utils/formatRecordDocument.ts";
import { formatSchemaIssues } from "#metalbrain/records/utils/formatSchemaIssues.ts";
import { parseRecordGroup } from "#metalbrain/records/utils/parseRecordGroup.ts";
import { throwViolations } from "#metalbrain/records/utils/throwViolations.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordDocument } from "#metalbrain/records/types/RecordDocument.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";
import type { RecordWriteOptions } from "#metalbrain/records/types/RecordWriteOptions.ts";

/**
 * Stages `record`'s group file once the group and its entry `id`, which an edit
 * just wrote, pass the kind's schema, leaving the index as it is.
 *
 * @throws {Error} When the group or that entry would break the kind's schema,
 * staging nothing.
 */
export async function writeRecordDocument(
  filesystem: Filesystem,
  kind: RecordKind,
  { file, document }: RecordDocument,
  { id, wordCap }: { id: string } & RecordWriteOptions,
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

  throwViolations(
    `The entry would break the ${kind.name} file schema, so nothing was written:`,
    [
      ...formatSchemaIssues(file, parsed.issues),
      ...(await findRecordEntryViolations(
        filesystem,
        kind,
        `${file}: entry ${id}`,
        written,
        wordCap,
      )),
    ],
  );

  await filesystem.write(file, content);
}
