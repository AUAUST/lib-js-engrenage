import { posix } from "node:path";

import { map, sort, toArray } from "@auaust/toolkit/array";
import { flatMap, unique } from "@auaust/toolkit/iterable";
import { split } from "@auaust/toolkit/string";

import {
  escapeGlob,
  toPosixPath,
  type ReadableFilesystem,
} from "#batiment/files";
import type { Directories, Directory } from "#types";

export async function listStructureDirectories(
  filesystem: ReadableFilesystem,
  directory: Directory,
  stops: Directories,
): Promise<string[]> {
  const files = await filesystem.list(directory, {
    skip: map(stops, escapeGlob),
  });

  const holding = flatMap(files, (file) => {
    const [
      name,
      ...nested
    ] = split(posix.relative(toPosixPath(directory), file), "/");

    return name === undefined || nested.length === 0 ? [] : [name];
  });

  return sort(toArray(unique(holding)));
}
