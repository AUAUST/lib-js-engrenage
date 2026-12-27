import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { isArray, isString } from "@auaust/toolkit";
import { filter, map, toSorted } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { isWithin, pathExists, resolveWithin } from "#foundation/filesystem";
import type { BuildRecord } from "#project/build/apis";
import type { Directory, File } from "#types";

async function readManifest(manifest: File): Promise<string[]> {
  if (!(await pathExists(manifest))) {
    return [];
  }

  const content: unknown = JSON.parse(await readFile(manifest, "utf-8"));

  return isArray(content) ? filter(content, isString) : [];
}

// @debt the plugin hooks wrapping this module in tsdown and Vite are untested; no test runs a real build with `clean: "emitted"`
export function createEmittedManifest({
  manifest,
  outDir,
}: {
  manifest: File;
  outDir: Directory;
}): BuildRecord {
  const emitted = new Set<string>();

  let removed = false;
  let failed = false;

  async function removePrevious() {
    if (removed) {
      return;
    }

    removed = true;

    const previous = await readManifest(manifest);

    await awaitAll(
      map(
        filter(previous, (file) => {
          return isWithin(outDir, file);
        }),
        (file) => {
          return rm(resolveWithin(outDir, file), { force: true });
        },
      ),
    );
  }

  function add(files: Iterable<string>) {
    for (const file of files) {
      emitted.add(file);
    }
  }

  function fail() {
    failed = true;
  }

  async function write() {
    if (failed) {
      return;
    }

    await mkdir(dirname(manifest), { recursive: true });

    await writeFile(manifest, JSON.stringify(toSorted(emitted)));
  }

  return {
    removePrevious,
    add,
    fail,
    write,
  };
}
