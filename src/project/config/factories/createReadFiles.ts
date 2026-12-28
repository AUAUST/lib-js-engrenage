import { stat } from "node:fs/promises";

import { freeze, toArray } from "@auaust/toolkit";
import { map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOrSet } from "@auaust/toolkit/maplike";
import { floor } from "@auaust/toolkit/math";

import { isMissingError, readTextFile } from "#foundation/filesystem";
import type { ReadFiles } from "#project/config/apis";
import type { File } from "#types";

async function readModifiedTime(file: File): Promise<number | undefined> {
  try {
    const { mtimeMs } = await stat(file);

    return mtimeMs;
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }
}

export function createReadFiles(): ReadFiles {
  const modifiedTimes = new Map<File, Promise<number | undefined>>();

  async function record(file: File, since: number): Promise<void> {
    await getOrSet(modifiedTimes, file, async () => {
      const modifiedTime = await readModifiedTime(file);

      return modifiedTime !== undefined && floor(modifiedTime) > since
        ? undefined
        : modifiedTime;
    });
  }

  async function read(file: File): Promise<string | undefined> {
    await getOrSet(modifiedTimes, file, () => readModifiedTime(file));

    return readTextFile(file);
  }

  function has(file: File): boolean {
    return modifiedTimes.has(file);
  }

  function list(): readonly File[] {
    return toArray(modifiedTimes.keys());
  }

  async function haveChanged(): Promise<boolean> {
    const changes = await awaitAll(
      map(toArray(modifiedTimes), async ([file, recorded]) => {
        return (await readModifiedTime(file)) !== (await recorded);
      }),
    );

    return some(changes, (isChanged) => isChanged);
  }

  return freeze({
    read,
    record,
    has,
    list,
    haveChanged,
  });
}
