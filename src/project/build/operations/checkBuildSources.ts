import { readFile } from "node:fs/promises";

import { array, boolean, looseObject, optional, string } from "valibot";

import { some } from "@auaust/toolkit/array";

import { isMissingError, resolveWithin } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { buildSourcesFile } from "#project/build/constants";
import type { SourceHistory } from "#project/build/ports";
import type {
  BuildSourcesRecord,
  BuildSourcesState,
} from "#project/build/types";
import type { Directory } from "#types";

const recordSchema = looseObject({
  sources: array(string()),
  commit: optional(string()),
  uncommitted: optional(boolean()),
});

async function readRecord(
  path: string,
): Promise<BuildSourcesRecord | undefined> {
  try {
    const content = await readFile(path, "utf-8");

    return validate(recordSchema, parseJson(content, path), path);
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }
}

/**
 * How the build of the project at `root` stands against the sources its record
 * lists: built from uncommitted changes to them, or older than a commit up to
 * the checkout's HEAD changing them, blocks; changes left uncommitted after
 * the build never do.
 */
export async function checkBuildSources(
  root: Directory,
  history: SourceHistory,
): Promise<BuildSourcesState> {
  const record = await readRecord(resolveWithin(root, buildSourcesFile));

  if (record?.commit === undefined || record.uncommitted === undefined) {
    return { kind: "unrecorded" };
  }

  const { commit, sources } = record;

  if (record.uncommitted) {
    return { kind: "uncommitted", commit };
  }

  const head = await history.readHead(root);

  if (head === commit) {
    return { kind: "fresh" };
  }

  const changed = head === undefined
    ? undefined
    : await history.listCommittedChanges(root, commit, head);

  const consumed = new Set(sources);

  if (changed === undefined || some(changed, (file) => consumed.has(file))) {
    return {
      kind: "outdated",
      commit,
      head,
    };
  }

  return { kind: "fresh" };
}
