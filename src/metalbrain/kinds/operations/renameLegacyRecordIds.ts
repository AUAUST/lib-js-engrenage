import { stringify } from "yaml";

import { isString } from "@auaust/toolkit";

import { backlogReferenceFiles } from "#metalbrain/backlog/constants.ts";
import { recordKinds } from "#metalbrain/kinds/constants.ts";
import { renamedRecordIdsFile } from "#metalbrain/records/constants.ts";
import {
  createRecordId,
  isLegacyRecordId,
  listRecordIds,
  readRecordGroups,
  readRenamedRecordIds,
  writeRecordIndex,
  type RecordKind,
} from "#metalbrain/records/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";

const quotePattern = /(?<![\w-])\d{6}-[\da-f]{4}(?![\w-])/gu;

interface KindRename {
  readonly files: readonly File[];
  readonly renamed: ReadonlyMap<string, string>;
}

async function renameKind(
  filesystem: Filesystem,
  kind: RecordKind,
): Promise<KindRename> {
  const taken = await listRecordIds(filesystem, kind);

  const files: File[] = [];

  const renamed = new Map<string, string>();

  for (const group of await readRecordGroups(filesystem, kind)) {
    files.push(group.file);

    if (group.kind === "invalid") {
      continue;
    }

    for (const { loose } of group.entries) {
      const { id } = loose;

      if (!isString(id) || !isLegacyRecordId(id)) {
        continue;
      }

      if (renamed.has(id)) {
        throw new Error(
          `Two ${kind.name} entries hold the ID ${id}, so no ID was renamed: close one, or give it a new ID by hand`,
        );
      }

      const next = createRecordId(kind, taken);

      taken.add(next);

      renamed.set(id, next);
    }
  }

  return { files, renamed };
}

async function rewriteQuotes(
  filesystem: Filesystem,
  files: readonly File[],
  rename: (former: string) => string | undefined,
) {
  for (const file of files) {
    const content = await filesystem.read(file);

    if (content === undefined) {
      continue;
    }

    const rewritten = content.replaceAll(quotePattern, (quote: string) => {
      return rename(quote) ?? quote;
    });

    if (rewritten !== content) {
      await filesystem.write(file, rewritten);
    }
  }
}

/**
 * Gives each entry holding a former `YYMMDD-xxxx` ID a new ID of its kind,
 * records each mapping in `renamedRecordIdsFile`, rewrites the quotes of renamed
 * IDs in the records, `backlogReferenceFiles` and `instructionFiles`, then
 * regenerates each kind's index. A former ID several kinds shared is rewritten
 * only in each kind's own files.
 *
 * @returns Each former ID renamed, with its new IDs.
 * @throws {Error} When two entries of one kind hold the same former ID,
 * renaming nothing.
 */
export async function renameLegacyRecordIds(
  filesystem: Filesystem,
  instructionFiles: Globs,
): Promise<Map<string, readonly string[]>> {
  const kinds: KindRename[] = [];

  for (const kind of recordKinds) {
    kinds.push(await renameKind(filesystem, kind));
  }

  const renamed = new Map<string, string[]>();

  for (const kind of kinds) {
    for (const [former, next] of kind.renamed) {
      renamed.set(former, [...(renamed.get(former) ?? []), next]);
    }
  }

  if (renamed.size === 0) {
    return renamed;
  }

  const mapping = new Map([
    ...(await readRenamedRecordIds(filesystem)),
    ...renamed,
  ]);

  await filesystem.write(
    renamedRecordIdsFile,
    stringify(
      Object.fromEntries(
        [...mapping].map(([former, ids]) => {
          return [former, ids.length === 1 ? ids[0] : ids];
        }),
      ),
      { lineWidth: 0 },
    ),
  );

  function renameSingle(former: string): string | undefined {
    const ids = renamed.get(former);

    return ids?.length === 1 ? ids[0] : undefined;
  }

  for (const kind of kinds) {
    await rewriteQuotes(filesystem, kind.files, (former) => {
      return kind.renamed.get(former) ?? renameSingle(former);
    });
  }

  await rewriteQuotes(
    filesystem,
    await filesystem.glob([...backlogReferenceFiles, ...instructionFiles]),
    renameSingle,
  );

  for (const kind of recordKinds) {
    await writeRecordIndex(filesystem, kind);
  }

  return renamed;
}
