import { stringify } from "yaml";

import {
  recordFileExtension,
  recordIndexName,
} from "#metalbrain/records/constants.ts";
import { readRecordGroups } from "#metalbrain/records/operations/readRecordGroups.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";
import type { File } from "#types/File.ts";

/**
 * Stages the generated `index.yml` of `kind`: each group's name, `purpose`
 * and entry IDs, in name order, so a lookup reads one file; a kind keeping
 * one file has none.
 *
 * @returns The index file, `undefined` for a kind keeping one file.
 */
export async function writeRecordIndex(
  filesystem: Filesystem,
  kind: RecordKind,
): Promise<File | undefined> {
  const { location } = kind;

  if (!("directory" in location)) {
    return;
  }

  const file = `${location.directory}/${recordIndexName}${recordFileExtension}` satisfies File;

  const groups = await readRecordGroups(filesystem, kind);

  const index = Object.fromEntries(
    groups.map((group) => {
      if (group.kind === "invalid") {
        return [group.name, { entries: [] }];
      }

      const ids = group.entries.flatMap(({ loose }) => {
        return loose.id ?? [];
      });

      return [
        group.name,
        {
          purpose: group.purpose,
          entries: ids,
        },
      ];
    }),
  );

  await filesystem.write(
    file,
    `# Generated from the ${kind.name} files by every ${kind.name} write. Do not edit.\n${stringify(index, { lineWidth: 0 })}`,
  );

  return file;
}
