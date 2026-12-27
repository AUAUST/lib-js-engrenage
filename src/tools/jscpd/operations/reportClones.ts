import { mkdir, readFile } from "node:fs/promises";
import { relative } from "node:path";

import { array, boolean, number, object, optional, string } from "valibot";

import { createExecutable, ExecutableError } from "@auaust/extendo/executables";
import { filter, includes, join, map, some } from "@auaust/toolkit/array";
import type { Maybe } from "@auaust/toolkit/types";

import { packages } from "#constants";
import { resolveWithin } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { resolveBinary } from "#foundation/processes";
import { baselineFile, type cloneDetection } from "#tools/jscpd/constants";
import { listScannedFiles } from "#tools/jscpd/operations/listScannedFiles.ts";
import { ensureCloneDetection } from "#tools/jscpd/utils/ensureCloneDetection.ts";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

const newClonesStatus = 1;

const reportFile = "jscpd-report.json";

const locationSchema = object({
  name: string(),
  start: number(),
  end: number(),
});

const reportSchema = object({
  duplicates: array(
    object({
      isNew: boolean(),
      kind: string(),
      method: optional(string()),
      firstFile: locationSchema,
      secondFile: locationSchema,
    }),
  ),
});

export async function reportClones(
  config: LoadedConfig,
  scope:
    | { files: Files }
    | {
        since: string;
        minTokens?: number | undefined;
        skipped?: readonly (keyof typeof cloneDetection)[] | undefined;
      },
): Promise<Maybe<string>> {
  const { root } = config.context;

  const scanned = await listScannedFiles(config);

  if (
    scanned.length === 0 ||
    ("files" in scope && !some(scope.files, (file) => includes(scanned, file)))
  ) {
    return;
  }

  const resources = await config.resolve("resources");

  const directory = resources.path("cache.jscpd");

  await mkdir(directory, { recursive: true });

  const options = "files" in scope
    ? ["--changed", "--baseline", resolveWithin(directory, baselineFile)]
    : [
        "--baseline-from-ref",
        scope.since,
        ...(scope.minTokens == null
          ? []
          : ["--min-tokens", String(scope.minTokens)]),
      ];

  ensureCloneDetection(options, "files" in scope ? [] : scope.skipped);

  try {
    await createExecutable(process.execPath)(
      [
        await resolveBinary(root, packages.jscpd, packages.jscpd),
        ...options,
        "--reporters",
        "json",
        "--output",
        directory,
        "--absolute",
        "--fail-on-new-clones=0",
        "--no-colors",
        "--no-tips",
        ...scanned,
      ],
      { cwd: root, passing: [0, newClonesStatus] },
    );
  } catch (error) {
    if (!(error instanceof ExecutableError)) {
      throw error;
    }

    const { reason, message, stdout, stderr } = error;

    throw new Error(
      `jscpd failed:\n${reason === "unstarted" ? message : stdout + stderr}`,
      { cause: error },
    );
  }

  const reportPath = resolveWithin(directory, reportFile);

  const content = await readFile(reportPath, "utf-8");

  const {
    duplicates,
  } = validate(reportSchema, parseJson(content, reportPath), reportPath);

  const lines = map(
    filter(
      map(
        filter(duplicates, ({ isNew }) => {
          return isNew;
        }),
        ({ firstFile, secondFile, kind, method = kind }) => {
          return {
            kind: method,
            locations: map([firstFile, secondFile], ({ name, start, end }) => {
              return {
                file: relative(root, name),
                start,
                end,
              };
            }),
          };
        },
      ),
      ({ locations }) => {
        return (
          !("files" in scope) ||
          some(locations, ({ file }) => includes(scope.files, file))
        );
      },
    ),
    ({ kind, locations }) => {
      const pair = join(
        map(locations, ({ file, start, end }) => {
          return `${file}:${start}-${end}`;
        }),
        " ~ ",
      );

      return `${pair} (${kind})`;
    },
  );

  return lines.length === 0 ? undefined : join(lines, "\n");
}
