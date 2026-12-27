import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, isAbsolute } from "node:path";

import { filter, map, some, toSorted } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  isMissingError,
  isWithin,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { buildSourcesFile } from "#project/build/constants";
import type { BuildRecord } from "#project/build/apis";
import type { SourceHistory } from "#project/build/ports";
import type { BuildSourcesRecord } from "#project/build/types";
import type { Directory, File, Files } from "#types";

async function isFile(path: string) {
  try {
    const stats = await stat(path);

    return stats.isFile();
  } catch (error) {
    if (isMissingError(error)) {
      return false;
    }

    throw error;
  }
}

async function describeRevision(
  root: Directory,
  sources: Files,
  history: SourceHistory,
): Promise<Omit<BuildSourcesRecord, "sources">> {
  const commit = await history.readHead(root);

  if (commit === undefined) {
    return {};
  }

  const consumed = new Set(sources);

  const changed = await history.listUncommitted(root);

  const uncommitted = some(changed, (file) => {
    return consumed.has(file);
  });

  return { commit, uncommitted };
}

/**
 * Records the files under `root` a build consumed, the commit it ran at and
 * whether any held uncommitted changes, so a later run can tell whether the
 * output matches the committed sources. Module IDs outside `root` or naming no
 * file, such as virtual modules, are left out.
 */
export function createBuildSources({
  root,
  inputs,
  history,
}: {
  root: Directory;
  inputs: readonly File[];
  history: SourceHistory;
}): BuildRecord {
  const consumed = new Set<string>(inputs);

  const record = resolveWithin(root, buildSourcesFile);

  let failed = false;

  async function removePrevious() {
    await rm(record, { force: true });
  }

  function add(ids: Iterable<string>) {
    for (const id of ids) {
      if (isAbsolute(id) && isWithin(root, id)) {
        consumed.add(relativeWithin(root, id));
      }
    }
  }

  function fail() {
    failed = true;
  }

  async function write() {
    if (failed) {
      return;
    }

    const candidates = toSorted(consumed);

    const present = await awaitAll(
      map(candidates, (source) => isFile(resolveWithin(root, source))),
    );

    const sources = filter(candidates, (_source, index) => present[index]);

    const written: BuildSourcesRecord = {
      sources,
      ...(await describeRevision(root, sources, history)),
    };

    await mkdir(dirname(record), { recursive: true });

    await writeFile(record, JSON.stringify(written));
  }

  return {
    removePrevious,
    add,
    fail,
    write,
  };
}
