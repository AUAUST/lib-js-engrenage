import { basename } from "node:path";

import { readDraft } from "#metalbrain/planning/issues/drafts/operations/readDraft.ts";
import {
  draftExtension,
  issueDraftsDirectory,
} from "#metalbrain/planning/issues/reads/constants";
import type { Filesystem } from "#metalbrain/files";
import type { Draft } from "#metalbrain/planning/issues/drafts/types";

async function readKnownDraft(filesystem: Filesystem, file: string) {
  try {
    return await readDraft(filesystem, file);
  } catch {
    return;
  }
}

export async function readLocalDrafts(
  filesystem: Filesystem,
): Promise<ReadonlyMap<string, Draft | undefined>> {
  const files = await filesystem.glob(
    `${issueDraftsDirectory}*${draftExtension}`,
  );

  const drafts = await Promise.all(
    files.map(async (file) => {
      return [
        basename(file).slice(0, -draftExtension.length),
        await readKnownDraft(filesystem, file),
      ] as const;
    }),
  );

  return new Map(drafts);
}
