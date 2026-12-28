import { createHash } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { filter, join, map, toSorted } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { trim } from "@auaust/toolkit/string";

import {
  isMissingError,
  isWithin,
  readTextFile,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { checkRunFiles } from "#workflows/gate/operations/checkRunFiles.ts";
import { formatGateEntry } from "#workflows/gate/utils/formatGateEntry.ts";
import type { LoadedConfig } from "#project/config";
import type { Directory, File, Files } from "#types";

interface RunFile {
  readonly file: File;
  readonly state: "present" | "removed" | "other";
  readonly content: string;
}

function hash(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

async function readRunFile(root: Directory, file: File): Promise<RunFile> {
  const path = resolveWithin(root, file);

  try {
    const entry = await stat(path);

    return entry.isFile()
      ? {
          file,
          state: "present",
          content: hash(await readFile(path)),
        }
      : {
          file,
          state: "other",
          content: "",
        };
  } catch (error) {
    if (isMissingError(error)) {
      return {
        file,
        state: "removed",
        content: "",
      };
    }

    throw error;
  }
}

function listInState(
  files: readonly RunFile[],
  selected: RunFile["state"],
): Files {
  return map(
    filter(files, ({ state }) => state === selected),
    ({ file }) => file,
  );
}

/**
 * Why an agent run may not stop yet: the faults the gate's checks at a stop find
 * in `files`, the absolute paths it changed, those outside the project left out.
 * A run refused once stops while these files stay as they were.
 */
export async function checkAgentStop(
  config: LoadedConfig,
  run: {
    runtime: string;
    session: string;
    agent: string;
    files: Files;
  },
): Promise<string | undefined> {
  const { root } = config.context;

  const paths = map(
    filter(run.files, (file) => isWithin(root, file)),
    (file) => relativeWithin(root, file),
  );

  const files = await awaitAll(
    map(toSorted(paths), (file) => readRunFile(root, file)),
  );

  const resources = await config.resolve("resources");

  const marker = resolveWithin(
    resources.path("cache.gate"),
    "stops",
    hash(JSON.stringify([run.runtime, run.session, run.agent])),
  );

  const checked = hash(JSON.stringify(files));

  if (trim(await readTextFile(marker)) === checked) {
    return;
  }

  const present = listInState(files, "present");

  const failures = present.length === 0
    ? []
    : await checkRunFiles(config, {
        files: present,
        removed: listInState(files, "removed"),
      });

  if (failures.length === 0) {
    return void (await rm(marker, { force: true }));
  }

  await mkdir(dirname(marker), { recursive: true });

  await writeFile(marker, `${checked}\n`);

  return `${join(map(failures, formatGateEntry), "\n")}\nFix them and stop again. If you must stop now, list these failures in your report and stop again without changing your files: the commit gate still refuses them.\n`;
}
